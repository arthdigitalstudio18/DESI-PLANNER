import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function Book3D({ book, color, url, from, onClose, onCover, onRemoveCover, onDetails, ink, onColor }: any) {
  const H = Math.min(300, Math.round(innerHeight * 0.46)), W = Math.round(H * 0.67);
  const T = Math.max(30, Math.min(64, Math.round(book.pages / 8)));
  const [turn, setTurn] = useState({ y: 28, x: -6 });
  const [drag, setDrag] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<any>(null);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pose = `rotateX(${turn.x}deg) rotateY(${turn.y}deg)`;
  // The shelf position, seen spine-first, relative to where the book floats.
  const shelf = () => {
    const to = ref.current!.getBoundingClientRect();
    const cx = ref.current!.parentElement!.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (cx.left + cx.width / 2), dy = from.top + from.height / 2 - (cx.top + cx.height / 2);
    return `translate3d(${dx}px,${dy}px,0) scale(${from.height / (H || to.height)}) rotateY(90deg)`;
  };
  useEffect(() => {
    if (!calm) ref.current!.animate(
      [{ transform: shelf() }, { transform: "translate3d(0,-30px,140px) scale(1.04) rotateY(80deg)", offset: 0.55 }, { transform: pose }],
      { duration: 1100, easing: "cubic-bezier(.3,.7,.25,1)" });
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    const was = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", key); document.body.style.overflow = was; };
  }, []);
  const close = () => {
    if (calm) return onClose();
    setLeaving(true);
    const a = ref.current!.animate([{ transform: ref.current!.style.transform }, { transform: shelf() }],
      { duration: 650, easing: "ease-in-out", fill: "forwards" });
    a.onfinish = onClose;
  };
  const face = (w: number, h: number, tf: string) => ({ width: w, height: h, left: (W - w) / 2, top: (H - h) / 2, transform: tf });
  const skin = `linear-gradient(160deg, ${color}, color-mix(in srgb, ${color} 72%, #000))`;
  return createPortal(
    <div className={`bk-veil ${leaving ? "bk-leaving" : ""}`} role="dialog" aria-modal="true" aria-label={`${book.title} in 3D`}
      onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="bk-stage" style={{ width: W, height: H }}
        onPointerDown={(e) => { start.current = { px: e.clientX, py: e.clientY, ...turn }; setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const s = start.current; if (s) setTurn({ y: s.y + (e.clientX - s.px) * 0.7, x: Math.max(-30, Math.min(30, s.x - (e.clientY - s.py) * 0.3)) }); }}
        onPointerUp={() => { start.current = null; setDrag(false); }} onPointerCancel={() => { start.current = null; setDrag(false); }}>
        <div ref={ref} className={`bk ${drag ? "bk-drag" : ""} ${ink === "#2b0712" ? "bk-light" : ""}`} style={{ transform: pose }}>
          <div className="bk-front" style={{ ...face(W, H, `translateZ(${T / 2}px)`), background: url ? `url(${url}) center/cover` : skin }}>
            {!url && <span className="bk-title"><b>{book.title}</b><small>{book.author}</small></span>}
          </div>
          <div className="bk-back" style={{ ...face(W, H, `rotateY(180deg) translateZ(${T / 2}px)`), background: skin }}>
            <span className="bk-title"><b>{book.title}</b><small>{book.pages} pages · page {book.page}</small></span>
          </div>
          <div className="bk-spine" style={{ ...face(T, H, `rotateY(-90deg) translateZ(${W / 2}px)`), background: skin }}>
            <span>{book.title}</span><small>{book.author}</small>
          </div>
          <div className="bk-edge" style={face(T - 4, H - 10, `rotateY(90deg) translateZ(${W / 2 - 4}px)`)} />
          <div className="bk-cut" style={face(W - 8, T - 4, `rotateX(90deg) translateZ(${H / 2 - 5}px)`)} />
          <div className="bk-cut" style={face(W - 8, T - 4, `rotateX(-90deg) translateZ(${H / 2 - 5}px)`)} />
        </div>
      </div>
      <div className="bk-bar">
        <p className="small">Drag the book to turn it</p>
        <div>
          {([["Cover", 0], ["Spine", 90], ["Back", 180]] as const).map(([n, y]) =>
            <button key={n} className="chip" onClick={() => setTurn({ y, x: 0 })}>{n}</button>)}
        </div>
        <div className="bk-colors">
          <span className="small">Spine colour</span>
          {["#65172B", "#27676A", "#B58A45", "#45513A", "#1F2A5C", "#5B2A6E", "#C94F73", "#111111", "#F1E4CC"].map((c) =>
            <button key={c} className="bk-swatch" style={{ background: c }} aria-label={`Spine colour ${c}`} onClick={() => onColor(c)} />)}
          <input type="color" aria-label="Pick any spine colour" value={color} onChange={(e) => onColor(e.target.value)} />
          <button className="chip" onClick={() => onColor(null)}>Default</button>
        </div>
        <div>
          <button className="btn btn-gold" onClick={onCover}>{url ? "Change cover photo" : "Add cover photo"}</button>
          {url && <button className="btn btn-ghost" onClick={onRemoveCover}>Remove photo</button>}
        </div>
        <div>
          <button className="btn btn-ghost" onClick={onDetails}>Reading details</button>
          <button className="btn" onClick={close} autoFocus>Put it back</button>
        </div>
      </div>
    </div>, document.body);
}
