import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  CanvasSink,
  CanvasSource,
  EncodedPacketSink,
  Input,
  InputVideoTrack,
  Mp4OutputFormat,
  Output,
  canEncodeVideo,
} from 'mediabunny';

export interface ProbeResult {
  input: Input;
  track: InputVideoTrack;
  duration: number;
  start: number;
  width: number;
  height: number;
  fps: number;
  codec: string;
  keyframeInterval: number | null;
  canDecode: boolean;
}

export async function probe(file: File): Promise<ProbeResult> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error('No video track found in this file.');
  const [start, end, stats, canDecode] = await Promise.all([
    track.getFirstTimestamp(),
    track.computeDuration(),
    track.computePacketStats(120),
    track.canDecode(),
  ]);
  return {
    input,
    track,
    start,
    duration: end - start,
    width: track.displayWidth,
    height: track.displayHeight,
    fps: stats.averagePacketRate,
    codec: track.codec ?? 'unknown',
    keyframeInterval: await estimateKeyframeInterval(track),
    canDecode,
  };
}

/** Median spacing of the first few keyframes (metadata only, cheap). */
async function estimateKeyframeInterval(track: InputVideoTrack): Promise<number | null> {
  const sink = new EncodedPacketSink(track);
  let pkt = await sink.getFirstPacket({ metadataOnly: true });
  if (pkt && pkt.type !== 'key') pkt = await sink.getNextKeyPacket(pkt, { metadataOnly: true });
  const times: number[] = [];
  while (pkt && times.length < 8) {
    times.push(pkt.timestamp);
    pkt = await sink.getNextKeyPacket(pkt, { metadataOnly: true });
  }
  if (times.length < 2) return null;
  const gaps = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)];
}

export async function thumbnail(p: ProbeResult, maxSize = 480): Promise<HTMLCanvasElement | OffscreenCanvas | null> {
  const sink = new CanvasSink(p.track, fitSize(p.width, p.height, maxSize));
  const c = await sink.getCanvas(p.start + Math.min(1, p.duration / 2));
  return c?.canvas ?? null;
}

export interface Options {
  targetSeconds: number;
  fps: number;
  maxSize: number; // max of long edge, 0 = original
  bitrate: number; // bits per second
  trimStart: number; // seconds from start of video
  trimEnd: number; // seconds from start of video
  keyframesOnly: boolean;
}

export interface Progress {
  done: number;
  total: number;
  canvas: HTMLCanvasElement;
}

/** Long-edge-limited, even dimensions (H.264 requires even sizes). */
export function fitSize(w: number, h: number, maxSize: number) {
  const scale = maxSize > 0 ? Math.min(1, maxSize / Math.max(w, h)) : 1;
  const even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2);
  return { width: even(w), height: even(h) };
}

export async function encoderSupported(width: number, height: number, bitrate: number) {
  return canEncodeVideo('avc', { width, height, bitrate });
}

export async function makeTimelapse(
  p: ProbeResult,
  opts: Options,
  onProgress: (pr: Progress) => void,
  signal: AbortSignal,
): Promise<Blob> {
  const { width, height } = fitSize(p.width, p.height, opts.maxSize);
  if (!(await encoderSupported(width, height, opts.bitrate))) {
    throw new Error(`This browser cannot encode H.264 at ${width}×${height}.`);
  }

  const total = Math.max(1, Math.round(opts.targetSeconds * opts.fps));
  const from = p.start + opts.trimStart;
  const span = Math.max(0, opts.trimEnd - opts.trimStart);
  const step = span / total;

  // Evenly spaced source timestamps (centre of each output frame's source window).
  let timestamps = Array.from({ length: total }, (_, i) => from + (i + 0.5) * step);

  if (opts.keyframesOnly) {
    // Snap each timestamp to the nearest preceding keyframe so only key packets get decoded.
    const pkts = new EncodedPacketSink(p.track);
    const snapped: number[] = [];
    for (const t of timestamps) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      const k = await pkts.getKeyPacket(t, { metadataOnly: true });
      snapped.push(k ? k.timestamp : t);
    }
    timestamps = snapped;
  }

  const sink = new CanvasSink(p.track, { width, height, fit: 'fill', poolSize: 2 });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new BufferTarget(),
  });
  const source = new CanvasSource(canvas, {
    codec: 'avc',
    bitrate: opts.bitrate,
    keyFrameInterval: 2,
    latencyMode: 'quality',
  });
  output.addVideoTrack(source, { frameRate: opts.fps });
  await output.start();

  try {
    let i = 0;
    for await (const frame of sink.canvasesAtTimestamps(timestamps)) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      if (frame) ctx.drawImage(frame.canvas, 0, 0, width, height);
      await source.add(i / opts.fps, 1 / opts.fps);
      i++;
      onProgress({ done: i, total, canvas });
    }
    // If the video ended early, pad with the last frame so length matches the request.
    while (i < total) {
      await source.add(i / opts.fps, 1 / opts.fps);
      i++;
      onProgress({ done: i, total, canvas });
    }
    await output.finalize();
  } catch (e) {
    await output.cancel().catch(() => {});
    throw e;
  }

  const buf = (output.target as BufferTarget).buffer!;
  return new Blob([buf], { type: 'video/mp4' });
}
