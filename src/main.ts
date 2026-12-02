import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { fitSize, makeTimelapse, probe, thumbnail, type ProbeResult } from './timelapse';
import { download, saveVideo } from './save';
import { initInstall } from './install';

registerSW({ immediate: true });
initInstall();

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const fileInput = $<HTMLInputElement>('file');
const info = $('info');
const thumbCanvas = $<HTMLCanvasElement>('thumb');
const meta = $('meta');
const probeStatus = $('probe-status');
const settings = $('settings');
const target = $<HTMLInputElement>('target');
const trimStart = $<HTMLInputElement>('trim-start');
const trimEnd = $<HTMLInputElement>('trim-end');
const fpsSel = $<HTMLSelectElement>('fps');
const sizeSel = $<HTMLSelectElement>('size');
const qualitySel = $<HTMLSelectElement>('quality');
const keyframes = $<HTMLInputElement>('keyframes');
const kfHint = $('kf-hint');
const speed = $('speed');
const estimate = $('estimate');
const go = $<HTMLButtonElement>('go');
const progressSec = $('progress');
const previewWrap = $('preview-wrap');
const bar = $<HTMLProgressElement>('bar');
const pstatus = $('pstatus');
const cancelBtn = $<HTMLButtonElement>('cancel');
const result = $('result');
const out = $<HTMLVideoElement>('out');
const rstatus = $('rstatus');
const saveBtn = $<HTMLButtonElement>('save');
const dlBtn = $<HTMLButtonElement>('dl');
const againBtn = $<HTMLButtonElement>('again');

let current: { file: File; p: ProbeResult } | null = null;
let output: { blob: Blob; name: string; url: string } | null = null;
let keyframesTouched = false;

if (!('VideoEncoder' in window) || !('VideoDecoder' in window)) {
  const u = $('unsupported');
  u.hidden = false;
  u.textContent =
    'This browser does not support WebCodecs, which is needed to process video on-device. ' +
    'Use Chrome on Android or Safari 17+ on iOS.';
  $('pick').hidden = true;
}

// ---------- helpers ----------
function parseTime(s: string): number | null {
  s = s.trim();
  if (!s) return null;
  const parts = s.split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}
function fmtTime(sec: number): string {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = String(sec % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
function fmtBytes(b: number): string {
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) (b /= 1024), i++;
  return `${b.toFixed(b < 10 && i ? 1 : 0)} ${u[i]}`;
}

function readSettings() {
  if (!current) return null;
  const { p } = current;
  const targetSeconds = parseTime(target.value);
  const ts = Math.min(parseTime(trimStart.value) ?? 0, p.duration);
  const te = Math.min(parseTime(trimEnd.value) ?? p.duration, p.duration);
  const fps = Number(fpsSel.value);
  const maxSize = Number(sizeSel.value);
  const { width, height } = fitSize(p.width, p.height, maxSize);
  const bitrate = Math.round(width * height * fps * Number(qualitySel.value));
  return { targetSeconds, trimStart: ts, trimEnd: te, fps, maxSize, width, height, bitrate };
}

function updateSummary() {
  const s = readSettings();
  if (!s || !current) return;
  const span = s.trimEnd - s.trimStart;
  go.disabled = !s.targetSeconds || span <= 0;
  if (!s.targetSeconds || span <= 0) {
    speed.textContent = span <= 0 ? 'Trim end must be after start.' : 'Enter an output length.';
    estimate.textContent = '';
    return;
  }
  const factor = span / s.targetSeconds;
  speed.textContent =
    factor >= 1
      ? `${fmtTime(span)} → ${fmtTime(s.targetSeconds)}  ·  ×${factor >= 10 ? factor.toFixed(0) : factor.toFixed(1)} speed`
      : `${fmtTime(span)} → ${fmtTime(s.targetSeconds)}  ·  slowed down (frames will repeat)`;

  const frameStep = span / (s.targetSeconds * s.fps);
  const kfi = current.p.keyframeInterval;
  const kfUseful = kfi != null && frameStep >= kfi * 0.9;
  if (!keyframesTouched) keyframes.checked = kfUseful;
  kfHint.textContent = kfi
    ? kfUseful
      ? `(fastest; keyframe every ${kfi.toFixed(1)}s, you need one every ${frameStep.toFixed(1)}s)`
      : `(keyframe every ${kfi.toFixed(1)}s, you need one every ${frameStep.toFixed(2)}s, so this would stutter)`
    : '';

  const bytes = (s.bitrate / 8) * s.targetSeconds;
  estimate.textContent = `${s.width}×${s.height}, ${Math.round(s.targetSeconds * s.fps)} frames, ≈${fmtBytes(bytes)}`;
}

for (const el of [target, trimStart, trimEnd, fpsSel, sizeSel, qualitySel]) {
  el.addEventListener('input', updateSummary);
}
keyframes.addEventListener('change', () => (keyframesTouched = true));

// ---------- pick ----------
fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  current?.p.input.dispose();
  current = null;
  settings.hidden = true;
  result.hidden = true;
  info.hidden = true;
  probeStatus.textContent = 'Reading video…';
  try {
    const p = await probe(file);
    current = { file, p };
    if (!p.canDecode) throw new Error(`This browser can't decode ${p.codec.toUpperCase()} video.`);
    meta.innerHTML = '';
    const rows: [string, string][] = [
      ['File', file.name],
      ['Size', fmtBytes(file.size)],
      ['Duration', fmtTime(p.duration)],
      ['Video', `${p.width}×${p.height} · ${p.fps.toFixed(p.fps % 1 ? 2 : 0)} fps · ${p.codec.toUpperCase()}`],
    ];
    for (const [k, v] of rows) {
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      meta.append(dt, dd);
    }
    trimStart.value = '0:00';
    trimEnd.value = fmtTime(p.duration);
    keyframesTouched = false;
    probeStatus.textContent = '';
    info.hidden = false;
    settings.hidden = false;
    updateSummary();
    const th = await thumbnail(p).catch(() => null);
    if (th) {
      thumbCanvas.width = th.width;
      thumbCanvas.height = th.height;
      thumbCanvas.getContext('2d')!.drawImage(th, 0, 0);
    }
  } catch (e) {
    console.error(e);
    probeStatus.textContent = `Couldn't read this video: ${(e as Error).message}`;
    settings.hidden = !current;
  }
});

// ---------- process ----------
let abort: AbortController | null = null;
let wakeLock: WakeLockSentinel | null = null;

async function lockScreen() {
  try {
    wakeLock = (await navigator.wakeLock?.request('screen')) ?? null;
  } catch {
    /* not available */
  }
}
document.addEventListener('visibilitychange', () => {
  if (abort && document.visibilityState === 'visible') lockScreen();
});

go.addEventListener('click', async () => {
  const s = readSettings();
  if (!s || !current || !s.targetSeconds) return;
  if (output) URL.revokeObjectURL(output.url), (output = null);

  settings.hidden = true;
  $('pick').hidden = true;
  result.hidden = true;
  progressSec.hidden = false;
  bar.value = 0;
  pstatus.textContent = 'Starting…';
  previewWrap.innerHTML = '';
  abort = new AbortController();
  await lockScreen();

  const t0 = performance.now();
  try {
    const blob = await makeTimelapse(
      current.p,
      { ...s, targetSeconds: s.targetSeconds, keyframesOnly: keyframes.checked },
      ({ done, total, canvas }) => {
        if (!canvas.isConnected) previewWrap.append(canvas);
        bar.value = done / total;
        const el = (performance.now() - t0) / 1000;
        const eta = done ? (el / done) * (total - done) : 0;
        pstatus.textContent = `Frame ${done} / ${total} · ${Math.round((done / total) * 100)}% · ~${fmtTime(eta)} left`;
      },
      abort.signal,
    );
    const base = current.file.name.replace(/\.[^.]+$/, '');
    const name = `${base}-timelapse-${Math.round(s.targetSeconds)}s.mp4`;
    output = { blob, name, url: URL.createObjectURL(blob) };
    out.src = output.url;
    rstatus.textContent = `${name} · ${fmtBytes(blob.size)} · took ${fmtTime((performance.now() - t0) / 1000)}`;
    progressSec.hidden = true;
    result.hidden = false;
  } catch (e) {
    progressSec.hidden = true;
    settings.hidden = false;
    $('pick').hidden = false;
    if ((e as Error).name !== 'AbortError') {
      console.error(e);
      probeStatus.textContent = `Failed: ${(e as Error).message}`;
    }
  } finally {
    abort = null;
    wakeLock?.release().catch(() => {});
    wakeLock = null;
  }
});

cancelBtn.addEventListener('click', () => abort?.abort());

// ---------- result ----------
saveBtn.addEventListener('click', async () => {
  if (!output) return;
  const r = await saveVideo(output.blob, output.name);
  if (r === 'downloaded') rstatus.textContent = `Downloaded ${output.name}`;
});
dlBtn.addEventListener('click', () => output && download(output.blob, output.name));
againBtn.addEventListener('click', () => {
  result.hidden = true;
  $('pick').hidden = false;
  settings.hidden = !current;
});
