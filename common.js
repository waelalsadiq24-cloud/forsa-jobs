export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const date = t => new Date(t).toLocaleDateString('ar-IQ', { day: 'numeric', month: 'long' });
export function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t.h); t.h = setTimeout(() => t.classList.remove('on'), 3500); }
export function pwa() {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
  const b = $('#install'); let ev;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false; });
  b.onclick = async () => { ev.prompt(); await ev.userChoice; b.hidden = true; };
  addEventListener('appinstalled', () => b.hidden = true);
  if (/iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone) $('#ios').hidden = false;
}
