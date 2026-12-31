const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const BTN = "button:not(.clay-nav):not([role=slider]), .chip, .btn";
if (!calm && matchMedia("(hover:hover) and (pointer:fine)").matches) {
  let cur: HTMLElement | null = null;
  const let_go = () => { if (cur) cur.style.translate = ""; cur = null; };
  addEventListener("pointermove", (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>(BTN + ", .clay-nav");
    if (el !== cur) { let_go(); cur = el || null; if (cur) cur.classList.add("magnet"); }
    if (!cur || cur.offsetWidth > 320) return;
    const r = cur.getBoundingClientRect();
    const f = (d: number) => Math.max(-4, Math.min(4, d * 0.14));
    cur.style.translate = `${f(e.clientX - r.left - r.width / 2)}px ${f(e.clientY - r.top - r.height / 2)}px`;
  }, { passive: true });
  document.addEventListener("pointerleave", let_go);
}
if (!calm) addEventListener("pointerdown", (e) => {
  const el = (e.target as Element).closest?.(BTN + ", .clay-nav");
  if (!el) return;
  const d = document.createElement("span"); d.className = "ripple";
  d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px";
  document.body.append(d); setTimeout(() => d.remove(), 650);
  el.animate([{ scale: "1" }, { scale: ".93" }, { scale: "1.03" }, { scale: "1" }], { duration: 380, easing: "ease-out" });
});
const bar = document.createElement("div"); bar.className = "scrollbar-gold"; document.body.append(bar);
const progress = () => { const h = document.documentElement; bar.style.scale = `${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)} 1`; };
addEventListener("scroll", progress, { passive: true }); progress();
if (!calm) for (let i = 0; i < 9; i++) {
  const l = document.createElement("i"); l.className = "petal";
  l.style.cssText = `left:${(i * 41 + 7) % 100}%;animation-duration:${16 + (i % 5) * 4}s;animation-delay:-${i * 3.3}s`;
  document.body.append(l);
}
// Install as an app
let prompt_: any = null;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
const installed = matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone;
const show = () => { const b = document.getElementById("install-btn"); if (b) b.hidden = installed || !(prompt_ || ios); };
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt_ = e; show(); });
addEventListener("appinstalled", () => { prompt_ = null; show(); });
new MutationObserver(show).observe(document.getElementById("root")!, { childList: true, subtree: true });
addEventListener("click", async (e) => {
  const b = (e.target as Element).closest?.("#install-btn") as HTMLElement | null;
  if (!b) return;
  if (prompt_) { prompt_.prompt(); await prompt_.userChoice; prompt_ = null; show(); }
  else b.textContent = "Tap Share, then Add to Home Screen";
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
