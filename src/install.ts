/** Install button + platform-specific "add to home screen" guide. */
type BIPEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };

const ua = navigator.userAgent;
const isAndroid = /Android/i.test(ua);
const standalone =
  matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function initInstall() {
  const btn = document.getElementById('install-btn') as HTMLButtonElement;
  const link = document.getElementById('install-link') as HTMLAnchorElement;
  const dlg = document.getElementById('install-dlg') as HTMLDialogElement;
  const nowBtn = document.getElementById('install-now') as HTMLButtonElement;
  const tabs = dlg.querySelectorAll<HTMLButtonElement>('.seg button');
  const panels = dlg.querySelectorAll<HTMLElement>('.steps[data-os]');
  let deferred: BIPEvent | null = null;

  const show = (os: string) => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.os === os)));
    panels.forEach((p) => (p.hidden = p.dataset.os !== os));
  };
  tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.os!)));
  show(isAndroid ? 'android' : 'ios');

  const open = (e?: Event) => {
    e?.preventDefault();
    dlg.showModal();
  };
  btn.addEventListener('click', open);
  link.addEventListener('click', open);
  dlg.addEventListener('click', (e) => e.target === dlg && dlg.close()); // backdrop tap

  if (standalone) {
    document.getElementById('install-sep')!.hidden = true; // already installed: drop the install link
    return;
  }
  btn.hidden = false;

  // Chrome/Edge on Android (and desktop) can install with one tap.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
    nowBtn.hidden = false;
  });
  nowBtn.addEventListener('click', async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    nowBtn.hidden = true;
    if (outcome === 'accepted') dlg.close();
  });
  window.addEventListener('appinstalled', () => {
    btn.hidden = true;
    dlg.close();
  });

}
