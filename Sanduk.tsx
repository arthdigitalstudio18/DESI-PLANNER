import { useEffect, useRef, useState } from "react";

export default function Sanduk({ letters, falling, photo, onRead }: any) {
  const [mine, setMine] = useState(false);
  const [sealed, setSealed] = useState(false);
  const was = useRef(false);
  const open = mine || !!falling;
  useEffect(() => {
    if (falling) { was.current = true; setMine(false); setSealed(false); return; }
    if (!was.current) return;
    was.current = false; setSealed(true);
    const t = setTimeout(() => setSealed(false), 1300);
    return () => clearTimeout(t);
  }, [falling]);
  const toggle = () => { if (!falling) { setMine(!mine); navigator.vibrate?.(30); } };
  const inside = letters.filter((l: any) => l.to !== falling);
  return (
    <div className="text-center">
      <div id="sanduk-box" className={`sk ${open ? "sk-is-open" : ""} ${sealed ? "sk-sealed" : ""}`}>
        <div className="sk-lining" aria-hidden><span>✦</span></div>
        <div className="sk-mouth" aria-hidden />
        {inside.slice(0, 5).map((l: any, i: number) => (
          <button key={l.id} className="sk-letter" tabIndex={open ? 0 : -1} aria-label={`Read the letter to ${l.to}`}
            style={{ left: `${9 + i * 16.5}%`, ["--r" as any]: `${(i - 2) * 5}deg`, transitionDelay: open ? `${0.4 + i * 0.09}s` : "0s" }}
            onClick={() => open && onRead(l.id)}><b>{l.to}</b></button>
        ))}
        {falling && <span className="sk-fall" aria-hidden><b>To: {falling}</b></span>}
        <div className="sk-cap" onClick={toggle} aria-hidden><i /><i /></div>
        <div className="sk-front" onClick={toggle} aria-hidden
          style={photo ? { backgroundImage: `url(${photo})` } : undefined}>
          <i /><i /><span className="sk-lock"><span /></span>
        </div>
        {sealed && Array.from({ length: 10 }, (_, i) => (
          <em key={i} className="sk-spark" style={{ ["--a" as any]: `${i * 36}deg` }}>✦</em>
        ))}
      </div>
      <button className="btn btn-gold mt-3" aria-expanded={open} disabled={!!falling} onClick={toggle}>
        {open ? "Close the sanduk" : "Open the sanduk"}</button>
      {open && !falling && <p className="small italic mt-1">
        {inside.length ? `Tap a letter to read it${inside.length > 5 ? ` (${inside.length - 5} more below)` : ""}.` : "Nothing inside yet. Write your first letter below."}</p>}
    </div>
  );
}
