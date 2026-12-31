import { useEffect, useMemo, useRef, useState } from "react";
import Sanduk from "./Sanduk";
import Book3D from "./Book3D";
import { createClient, savePhoto, downloadBackup, restorePhotos } from "./local";
import {
  Sun, Moon, Sparkles, Flower2, Droplets, Footprints, Wind, Trophy,
  ShoppingBasket, Pill, Heart, Cake, Luggage, Hourglass, Target, Wallet,
  BookOpen, Feather, Lock, Coins, ChevronLeft, ChevronRight, Plus, Minus, Play,
  Pause, RotateCcw, X, Search, Star, Clock, Flame, Crown, Gem, Check,
  CalendarDays, Image as ImageIcon, Snowflake, Copy, Trash2,
  Mail, Send, Coffee, Camera, PenLine, Archive,
} from "lucide-react";
import {
  AREAS, FEELS, MOODS, AFFIRMATIONS, HABIT_LIBRARY, SECTIONS, PROMPTS,
  defaultPlanner, blankPlanner, normalizePlanner, rollDaily, addDays, fmtDay, fmtShort, parseKey, toKey, uid, money,
  indiaParts, indiaTodayKey, indiaTimeLabel,
} from "./data";
import palaceUrl from "../img/8cdf4f74605589a0-image_a160d63a5929.webp";
import jewelleryUrl from "../img/799af45a5cebef64-image_a85c470030f8.webp";
import manuscriptUrl from "../img/1a7c6b34692feda1-image_ff3ce077bc22.webp";
import sandukUrl from "../img/c2a065c6c4405d27-img-u7541839477625799141-1.webp";
import daakUrl from "../img/9019c0e9c6c2ea49-image_1fd39f9e705b.webp";
import jhumkaUrl from "../img/4ea872b64f8cf3ef-img-u7541841814627541308-1.webp";
import desiCoreUrl from "../img/f17b58f51a8cfbef-img-u7541841814627541308-2.webp";
import moodSareeUrl from "../img/e31659f44c22d9ac-img-u7541888592854930574-1.webp";
import moodBurgundyUrl from "../img/36a77b855d21e4fa-img-u7541888592854930574-2.webp";

import lotusPink from "../img/lotus-pink.webp";
import lotusCream from "../img/lotus-cream.webp";
import lotusGold from "../img/lotus-gold.webp";
const client = createClient();
const FRAME_ART = [palaceUrl, jewelleryUrl, manuscriptUrl];
const SPINE = ["#65172B","#27676A","#B58A45","#45513A","#79263B","#896A43","#536B4E","#B76E55","#4A1022","#B66E76"];

/* ---------- decorative pieces ---------- */
for (const [n, u] of [["pink", lotusPink], ["cream", lotusCream], ["gold", lotusGold]])
  document.documentElement.style.setProperty(`--lotus-${n}`, `url(${u})`);
export function Lotus({ size = 34, color = "#C94F73", className = "" }: any) {
  const tone = /#F1E4CC|#F6EFDF/i.test(color) ? "cream" : color === "#B58A45" ? "gold" : "pink";
  return <span className={`lotus3d ${className}`} style={{ width: size * 1.15, height: size * 1.15 * 0.68 }} aria-hidden>
    <i style={{ backgroundImage: `var(--lotus-${tone})`, animationDelay: `-${(size % 7) * 0.6}s` }} /></span>;
}
function Divider() {
  return (
    <div className="flex items-center gap-3 my-1" aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#B58A45] to-[#B58A45]" />
      <Lotus size={26} />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#B58A45] to-[#B58A45]" />
    </div>
  );
}
function Card({ title, icon: Icon, children, velvet = false, className = "" }: any) {
  return (
    <section className={`${velvet ? "velvet" : "parchment"} gold-frame rounded-[18px] p-5 anim-fadeUp ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="font-display text-[1.45rem] leading-none font-semibold flex items-center gap-2 min-w-0">
          {Icon && <Icon size={19} className="text-[#B58A45] flex-none" />}
          <span className="[overflow-wrap:anywhere]">{title}</span>
        </h3>
        <Lotus size={24} className="flex-none opacity-80" />
      </div>
      {children}
    </section>
  );
}
function AddRow({ placeholder, onAdd, label = "Add" }: any) {
  const [v, setV] = useState("");
  const submit = () => { if (v.trim()) { onAdd(v.trim()); setV(""); } };
  return (
    <div className="flex gap-2 mt-3">
      <input className="inp" value={v} placeholder={placeholder} aria-label={placeholder}
        onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
      <button className="btn flex-none" onClick={submit}><Plus size={15} />{label}</button>
    </div>
  );
}
function Ring({ pct, label, sub }: any) {
  const r = 34, c = 2 * Math.PI * r;
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(t);
  }, []);
  return (
    <div className="relative w-[92px] h-[92px] flex-none">
      <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
        <circle cx="42" cy="42" r={r} fill="none" stroke="#B58A4540" strokeWidth="7" />
        <circle cx="42" cy="42" r={r} fill="none" stroke="#B58A45" strokeWidth="7" strokeLinecap="round"
          className="ring-draw"
          strokeDasharray={c} strokeDashoffset={drawn ? c * (1 - Math.min(1, Math.max(0, pct))) : c} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1">
        <span className="font-display text-xl font-bold leading-none">{label}</span>
        {sub && <span className="text-[.6rem] uppercase tracking-wider opacity-70">{sub}</span>}
      </div>
    </div>
  );
}
function Wheel({ ratings, size = 210 }: any) {
  const cx = 110, cy = 110, R = 82;
  const pt = (i: number, v: number) => {
    const a = (i / AREAS.length) * Math.PI * 2 - Math.PI / 2;
    return `${cx + Math.cos(a) * R * (v / 10)},${cy + Math.sin(a) * R * (v / 10)}`;
  };
  return (
    <svg viewBox="0 0 220 220" style={{ width: size, maxWidth: "100%" }} className="mx-auto block">
      {[2.5, 5, 7.5, 10].map((v) => (
        <polygon key={v} points={AREAS.map((_, i) => pt(i, v)).join(" ")} fill="none" stroke="#B58A4555" />
      ))}
      {AREAS.map((a, i) => {
        const [x, y] = pt(i, 12.4).split(",").map(Number);
        return <text key={a} x={x} y={y} textAnchor="middle" fontSize="9.5" fill="currentColor" fontStyle="italic">{a}</text>;
      })}
      <polygon points={AREAS.map((a, i) => pt(i, ratings[a] ?? 5)).join(" ")}
        fill="#C94F7355" stroke="#79263B" strokeWidth="2" className="wheel-pop" />
      {AREAS.map((a, i) => {
        const [x, y] = pt(i, ratings[a] ?? 5).split(",").map(Number);
        return <circle key={a} cx={x} cy={y} r="3.5" fill="#B58A45" className="wheel-pop"
          style={{ animationDelay: `${0.25 + i * 0.09}s`, transformOrigin: `${x}px ${y}px` }} />;
      })}
    </svg>
  );
}
function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf = 0; const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 900);
      setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown.toLocaleString()}</>;
}
let timerMemo: any = null;
function FocusTimer({ onLog }: any) {
  const [memo] = useState<any>(() => timerMemo || { mode: "deep", mins: 25, secs: 1500, phase: "work", cycles: 0, running: false, started: false, at: Date.now() });
  const [mode, setMode] = useState<"deep" | "cycles" | "stopwatch">(memo.mode);
  const [mins, setMins] = useState(memo.mins);
  const [secs, setSecs] = useState(memo.secs);
  const [phase, setPhase] = useState<"work" | "rest">(memo.phase);
  const [cycles, setCycles] = useState(memo.cycles);
  const [running, setRunning] = useState(memo.running);
  const [started, setStarted] = useState(memo.started);
  const [logMsg, setLogMsg] = useState("");
  const last = useRef<number>(memo.at);
  const wasRunning = useRef<boolean>(memo.running);
  useEffect(() => {
    if (!running) { wasRunning.current = false; return; }
    if (!wasRunning.current) { last.current = Date.now(); wasRunning.current = true; }
    let left = secs, ph = phase, done = cycles;
    const tick = () => {
      let n = Math.floor((Date.now() - last.current) / 1000);
      if (n < 1) return;
      last.current += n * 1000;
      if (mode === "stopwatch") left += n;
      else while (n-- > 0) {
        if (left > 1) { left--; continue; }
        if (mode === "cycles") { if (ph === "work") { ph = "rest"; done++; left = 300; } else { ph = "work"; left = mins * 60; } }
        else { left = 0; setRunning(false); navigator.vibrate?.(200); break; }
      }
      setSecs(left); setPhase(ph); setCycles(done);
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [running, mode, phase, mins]);
  timerMemo = { mode, mins, secs, phase, cycles, running, started, at: running ? last.current : Date.now() };
  const reset = (m = mode, minutes = mins) => {
    setRunning(false); setStarted(false); setPhase("work"); setCycles(0);
    setSecs(m === "stopwatch" ? 0 : minutes * 60);
  };
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  return (
    <div className="text-center">
      <div className="flex flex-wrap justify-center gap-2">
        {([["deep", "Deep focus"], ["cycles", "Work & rest"], ["stopwatch", "Stopwatch"]] as const).map(([m, label]) => (
          <button key={m} className={`chip ${mode === m ? "chip-on" : ""}`} aria-pressed={mode === m}
            onClick={() => { setMode(m); reset(m); }}>{label}</button>
        ))}
      </div>
      <div className="relative w-[168px] h-[168px] mx-auto mt-3 flex items-center justify-center">
        {running && [0, 1, 2].map((i) => (
          <span key={i} className="focus-ripple" style={{ animationDelay: `${i * 0.7}s` }} aria-hidden />
        ))}
        <span className="absolute inset-3 rounded-full border border-[#D9B87866] bg-[#380B1A55] shadow-[inset_0_2px_10px_rgba(255,230,200,.25)]" aria-hidden />
        <div className={`relative font-display text-5xl font-semibold tabular-nums ${running ? "anim-timerPulse" : ""}`}>{mm}:{ss}</div>
      </div>
      {mode === "cycles" && (
        <p className="small italic mt-1">{phase === "work" ? "Work" : "Rest"} · {cycles} {cycles === 1 ? "cycle" : "cycles"} done · rest is 5 min</p>
      )}
      {mode !== "stopwatch" && (
        <div className="flex flex-wrap justify-center gap-2 mt-3">
          {[15, 25, 50].map((m) => (
            <button key={m} className={`chip ${mins === m ? "chip-on" : ""}`}
              onClick={() => { setMins(m); reset(mode, m); }}>{m} min</button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-2 mt-3">
        <button className="btn" onClick={() => {
          // A finished countdown begins again instead of resuming at 0:00.
          if (!running && mode !== "stopwatch" && secs === 0) { setSecs(mins * 60); setPhase("work"); }
          setRunning(!running); setStarted(true); setLogMsg("");
        }}>
          {running ? <Pause size={15} /> : <Play size={15} />}{running ? "Pause" : started && secs > 0 ? "Resume" : "Begin"}
        </button>
        <button className="btn btn-ghost" onClick={() => { reset(); setLogMsg(""); }}>
          <RotateCcw size={15} />Reset
        </button>
        <button className="btn btn-gold" onClick={() => {
          const didWork = mode === "stopwatch" ? secs > 0
            : cycles > 0 || phase === "rest" || (started && secs < mins * 60);
          if (!didWork) { setLogMsg("Begin a session first — then log it."); return; }
          onLog(); setLogMsg("Logged — a lotus for your garden.");
        }}><Flower2 size={15} />Log session</button>
      </div>
      {logMsg && <p className="small mt-2 italic" role="status">{logMsg}</p>}
      {mode === "deep" && secs === 0 && started && <p className="small mt-2 italic">Session complete — log it to grow your garden.</p>}
    </div>
  );
}
/* ---------- Steps & Sleep, in the reference format, desi theme ---------- */
const fmtDur = (h: number) => {
  const mins = Math.round(h * 60);
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`;
};
function StepsCard({ s }: any) {
  const { p, up } = s;
  const goal = p.stepsGoal || 10000;
  const steps = p.steps || 0;
  const done = p.workoutDoneDate === s.indiaToday;
  const [slide, setSlide] = useState(0);
  const slideRef = useRef(0);
  const dragging = useRef(false);
  const setSteps = (v: number) => {
    const next = Math.max(0, Math.min(Math.max(15000, goal), Math.round(v / 100) * 100));
    if (steps < goal && next >= goal) s.celebrate?.("Daily steps goal reached");
    up((n: any) => { n.steps = next; });
  };
  const ringFromEvent = (e: any) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    let frac = (Math.atan2(y, x) * 180 / Math.PI + 90) / 360;
    if (frac < 0) frac += 1;
    setSteps(frac * goal);
  };
  const R = 80, C = 2 * Math.PI * R;
  const pct = Math.min(1, steps / goal);
  const slidePct = done ? 100 : slide;
  const moveSlide = (e: any) => {
    const r = e.currentTarget.getBoundingClientRect();
    const v = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
    slideRef.current = v; setSlide(v);
  };
  const releaseSlide = () => {
    if (!dragging.current) return;
    dragging.current = false;
    if (slideRef.current >= 92) { up((n: any) => { n.workoutDoneDate = s.indiaToday; }); s.celebrate?.("Workout done today"); }
    slideRef.current = 0; setSlide(0);
  };
  return (
    <section className="velvet gold-frame rounded-[18px] p-5 anim-fadeUp relative">
      <span className="gingham absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 -rotate-2 rounded-sm shadow" aria-hidden />
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[1.45rem] leading-none font-semibold flex items-center gap-2">
          <Footprints size={19} className="text-[#D9B878]" />Steps</h3>
        <p className="text-sm text-[#E8D5B0]">{steps >= goal ? "Goal reached" : `${(goal - steps).toLocaleString()} to go`}</p>
      </div>
      <div className="relative w-[228px] max-w-full mx-auto mt-2 cursor-pointer touch-none select-none"
        role="slider" tabIndex={0} aria-label="Steps — drag around the ring"
        aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(steps, goal)}
        aria-valuetext={`${steps.toLocaleString()} of ${goal.toLocaleString()} steps`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); ringFromEvent(e); }}
        onPointerMove={(e) => { if (e.buttons) ringFromEvent(e); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setSteps(steps + 100); }
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setSteps(steps - 100); }
        }}>
        <svg viewBox="0 0 200 200" className="w-full block">
          <defs>
            <linearGradient id="stepsGrad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#B58A45" /><stop offset="55%" stopColor="#E9C87E" />
              <stop offset="100%" stopColor="#E88CA5" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r={R} fill="none" stroke="#F6EFDF26" strokeWidth="17" />
          <circle cx="100" cy="100" r={R} fill="none" stroke="url(#stepsGrad)" strokeWidth="17"
            strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)}
            className="arc-draw"
            transform="rotate(-90 100 100)" />
          {Array.from({ length: 36 }).map((_, i) => {
            const a = (i / 36) * Math.PI * 2;
            return <circle key={i} cx={100 + Math.cos(a) * 60} cy={100 + Math.sin(a) * 60}
              r={i % 9 === 0 ? 2.2 : 1.3} fill="#E8D5B0" opacity={i / 36 <= pct ? 0.95 : 0.35} />;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-8">
          <span className="font-display text-[2.6rem] font-semibold leading-none">{steps.toLocaleString()}</span>
          <span className="small mt-1">of {goal.toLocaleString()}</span>
          <Lotus size={30} className="mt-1.5 opacity-90" />
        </div>
      </div>
      <div className="flex justify-center gap-3 mt-1">
        <button className="btn btn-ghost !px-6" onClick={() => setSteps(steps - 500)}>−500</button>
        <button className="btn !px-6" style={{ background: "linear-gradient(160deg,#C94F73,#79263B)" }}
          onClick={() => setSteps(steps + 500)}>+500</button>
      </div>
      <div className={`relative mt-4 h-[52px] rounded-full border touch-none select-none overflow-hidden
          ${done ? "border-[#D9B878] bg-[#D9B87826]" : "border-[#D9B87888] bg-[#380B1A66]"}`}
        role="slider" tabIndex={0} aria-label={done ? "Workout done today — tap to undo" : "Slide to complete today's workout"}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(slidePct)}
        aria-valuetext={done ? "Workout done today" : `${Math.round(slidePct)} percent`}
        onPointerDown={(e) => {
          if (done) { up((n: any) => { n.workoutDoneDate = null; }); return; }
          dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); moveSlide(e);
        }}
        onPointerMove={(e) => { if (dragging.current) moveSlide(e); }}
        onPointerUp={releaseSlide} onPointerCancel={releaseSlide}
        onKeyDown={(e) => {
          if (done) {
            if (e.key === "ArrowLeft" || e.key === "Home" || e.key === "Backspace") {
              e.preventDefault(); up((n: any) => { n.workoutDoneDate = null; });
            }
            return;
          }
          if (e.key === "ArrowRight" || e.key === "End") {
            e.preventDefault();
            const v = e.key === "End" ? 100 : Math.min(100, slide + 25);
            if (v >= 92) { up((n: any) => { n.workoutDoneDate = s.indiaToday; }); s.celebrate?.("Workout done today"); setSlide(0); }
            else setSlide(v);
          }
          if (e.key === "ArrowLeft") { e.preventDefault(); setSlide(Math.max(0, slide - 25)); }
        }}>
        <span className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#79263B] to-[#C94F7388] rounded-full"
          style={{ width: `${slidePct}%` }} aria-hidden />
        <span className="absolute inset-0 flex items-center justify-center text-sm px-14 text-center pointer-events-none">
          {done ? "Workout done today · tap to undo" : "Slide to complete today's workout"}
        </span>
        <span className="absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFF8E8] border-2 border-[#C94F73] shadow flex items-center justify-center text-[#79263B] pointer-events-none"
          style={{ left: `calc(${slidePct}% - ${slidePct * 0.44}px + 3px)` }} aria-hidden>
          {done ? <Check size={20} /> : <Footprints size={19} />}
        </span>
      </div>
    </section>
  );
}
function SleepCard({ s }: any) {
  const { p, up } = s;
  const hours = Math.max(4, Math.min(12, p.sleepHours ?? 7));
  const frac = (hours - 4) / 8;
  const setHours = (v: number) => {
    const q = Math.max(4, Math.min(12, Math.round(v * 4) / 4));
    up((n: any) => {
      n.sleepHours = q;
      const nights = [...(n.sleepNights || [])];
      if (nights.length === 0) nights.push(q);
      else nights[nights.length - 1] = q;
      n.sleepNights = nights.slice(-7);
    });
  };
  const arcFromEvent = (e: any) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 320;
    const y = (e.clientY - r.top) / r.height * 196;
    let theta = Math.atan2(158 - y, x - 160) * 180 / Math.PI;
    if (theta < 0) theta = x < 160 ? 180 : 0;
    setHours(4 + ((180 - theta) / 180) * 8);
  };
  const cx = 160, cy = 158, R = 128;
  const pt = (f: number) => {
    const a = Math.PI * (1 - f);
    return [cx + Math.cos(a) * R, cy - Math.sin(a) * R];
  };
  const [mx, my] = pt(frac);
  const arc = (f: number) => {
    const [x, y] = pt(f);
    return `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${x} ${y}`;
  };
  const nights = (p.sleepNights?.length ? p.sleepNights : [hours]).slice(-7);
  // Bars are the most recent nights, so their day labels end today.
  const days = Array.from({ length: nights.length }, (_, i) => addDays(s.indiaToday, i - (nights.length - 1)));
  return (
    <section className="velvet gold-frame rounded-[18px] p-5 anim-fadeUp relative overflow-hidden">
      {Array.from({ length: 22 }).map((_, i) => (
        <span key={i} className="absolute rounded-full bg-[#E9C87E] pointer-events-none" aria-hidden
          style={{
            left: `${(i * 43) % 96}%`, top: `${(i * 29) % 62}%`,
            width: i % 5 === 0 ? 3 : 2, height: i % 5 === 0 ? 3 : 2, opacity: 0.35 + (i % 4) * 0.16,
          }} />
      ))}
      <span className="washi absolute -top-1 left-1/2 -translate-x-1/2 w-24 h-6 -rotate-2 z-10" aria-hidden />
      <div className="relative flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[1.45rem] leading-none font-semibold flex items-center gap-2">
          <Moon size={19} className="text-[#D9B878]" />Sleep</h3>
        <p className="text-sm text-[#E8D5B0] text-right">
          {hours >= 7.5 ? "Well rested" : `${fmtDur(8 - hours)} short of 8h`}</p>
      </div>
      <div className="relative w-[330px] max-w-full mx-auto cursor-pointer touch-none select-none"
        role="slider" tabIndex={0} aria-label="Sleep — drag the moon"
        aria-valuemin={4} aria-valuemax={12} aria-valuenow={hours}
        aria-valuetext={`${fmtDur(hours)} of sleep`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); arcFromEvent(e); }}
        onPointerMove={(e) => { if (e.buttons) arcFromEvent(e); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setHours(hours + 0.25); }
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setHours(hours - 0.25); }
        }}>
        <svg viewBox="0 0 320 196" className="w-full block">
          <defs>
            <linearGradient id="sleepGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#27676A" /><stop offset="55%" stopColor="#B66E76" />
              <stop offset="100%" stopColor="#E9C87E" />
            </linearGradient>
          </defs>
          <path d={arc(1)} fill="none" stroke="#F6EFDF22" strokeWidth="19" strokeLinecap="round" />
          {frac > 0.005 && <path d={arc(frac)} fill="none" stroke="url(#sleepGrad)" strokeWidth="19" strokeLinecap="round"
            style={{ transition: "d .35s ease" }} />}
          <g transform={`translate(${mx} ${my})`}>
            <circle r="17" fill="#FFF3D6" stroke="#B58A45" strokeWidth="2" />
            <circle cx="7" cy="-4" r="13.5" fill="#4A1022" />
            <circle cx="-6" cy="7" r="2" fill="#B58A45" opacity=".7" />
          </g>
        </svg>
        <div className="absolute inset-x-0 bottom-1 text-center pointer-events-none">
          <p className="font-display text-[2.7rem] font-semibold leading-none">{fmtDur(hours)}</p>
          <p className="small italic mt-1.5">Drag the moon</p>
        </div>
      </div>
      <div className="relative flex items-end gap-2 mt-3 px-1">
        {nights.map((h: number, i: number) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5" title={`${fmtShort(days[i])} — ${fmtDur(h)}`}>
            <div className="w-full flex items-end h-12">
              <div className={`bar-grow w-full rounded-lg ${i === nights.length - 1
                  ? "bg-gradient-to-t from-[#C94F73] to-[#E9C87E]"
                  : "bg-gradient-to-t from-[#79263B] to-[#B66E76]"}`}
                style={{ height: `${Math.max(14, Math.min(100, h / 12 * 100))}%`, animationDelay: `${i * 0.09}s` }} />
            </div>
            <span className="text-[.68rem] uppercase tracking-wider text-[#E8D5B0]">
              {parseKey(days[i]).toLocaleDateString("en-GB", { weekday: "narrow" })}</span>
          </div>
        ))}
      </div>
      <div className="relative flex flex-wrap items-end gap-3 mt-4">
        <label className="block"><span className="small">Bed time</span>
          <input type="time" className="inp mt-1 !w-[7.5rem]" value={p.bedTime || "23:00"} aria-label="Bed time"
            onChange={(e) => {
              const bed = e.target.value; if (!bed) return;
              up((n: any) => { n.bedTime = bed; });
              const [bh, bm] = bed.split(":").map(Number);
              const [wh, wm] = (p.wakeTime || "06:30").split(":").map(Number);
              let dur = (wh * 60 + wm) - (bh * 60 + bm); if (dur <= 0) dur += 1440;
              setHours(dur / 60);
            }} /></label>
        <label className="block"><span className="small">Wake time</span>
          <input type="time" className="inp mt-1 !w-[7.5rem]" value={p.wakeTime || "06:30"} aria-label="Wake time"
            onChange={(e) => {
              const wake = e.target.value; if (!wake) return;
              up((n: any) => { n.wakeTime = wake; });
              const [bh, bm] = (p.bedTime || "23:00").split(":").map(Number);
              const [wh, wm] = wake.split(":").map(Number);
              let dur = (wh * 60 + wm) - (bh * 60 + bm); if (dur <= 0) dur += 1440;
              setHours(dur / 60);
            }} /></label>
        <p className="small italic pb-2">{fmtDur(hours)} in bed, {p.bedTime || "23:00"} to {p.wakeTime || "06:30"}</p>
      </div>
    </section>
  );
}
/* ---------- Supplements, in the reference format, desi theme ---------- */
const CAPSULE_COLORS: [string, string][] = [
  ["#E9C87E", "#FFF3D6"], ["#D7C19D", "#F6EFDF"], ["#E8B4BC", "#FFF6EC"],
  ["#C9B8D9", "#F3EDE3"], ["#9FC2BC", "#EFF5EC"], ["#E3A98F", "#FFF0E2"],
];
function Capsule({ c1, c2, faded = false }: any) {
  return (
    <svg viewBox="0 0 72 48" className="w-[62px] h-[42px] capsule-bob" aria-hidden
      style={{ opacity: faded ? 0.55 : 1, filter: "drop-shadow(0 3px 4px #4A10222e)" }}>
      <g transform="rotate(-28 36 24)">
        <path d="M36 15 H19 a9 9 0 0 0 0 18 h17 Z" fill={c1} />
        <path d="M36 15 h17 a9 9 0 0 1 0 18 H36 Z" fill={c2} />
        <rect x="10" y="15" width="52" height="18" rx="9" fill="none" stroke="#B58A4555" strokeWidth="1.2" />
        <ellipse cx="25" cy="20" rx="9" ry="2.6" fill="#FFFFFF" opacity=".65" transform="rotate(-4 25 20)" />
      </g>
    </svg>
  );
}
function SupplementsCard({ s }: any) {
  const { p, up } = s;
  const list = p.supplements || [];
  const doneCount = list.filter((x: any) => x.done).length;
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [time, setTime] = useState("08:00");
  const [dose, setDose] = useState("1 capsule");
  const [labelPhoto, setLabelPhoto] = useState<string | null>(null);
  const add = () => {
    if (!name.trim()) return;
    const [c1, c2] = CAPSULE_COLORS[list.length % CAPSULE_COLORS.length];
    up((n: any) => n.supplements.push({
      id: uid(), name: name.trim(), time: time || "08:00",
      dose: dose.trim() || "1 capsule", done: false, c1, c2, photo: labelPhoto,
    }));
    setName(""); setDose("1 capsule"); setLabelPhoto(null); setAdding(false);
  };
  return (
    <section className="parchment gold-frame rounded-[18px] p-5 anim-fadeUp relative">
      <span className="lace absolute -top-2 left-6 right-6 h-4 rounded-full opacity-70 pointer-events-none" aria-hidden />
      <div className="flex items-baseline justify-between gap-3 mt-1">
        <h3 className="text-[.82rem] font-bold uppercase tracking-[.28em] flex items-center gap-2">
          <Pill size={16} className="text-[#B58A45]" />Supplements
        </h3>
        <p className="text-sm opacity-70 whitespace-nowrap">{doneCount} of {list.length} today</p>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-4">
        {list.map((x: any, i: number) => {
          const [fc1, fc2] = CAPSULE_COLORS[i % CAPSULE_COLORS.length];
          return (
            <div key={x.id} className="relative tile-in" style={{ ["--d" as any]: `${i * 90}ms` }}>
            <button aria-pressed={!!x.done}
              aria-label={`${x.name}, ${x.time}, ${x.dose} — ${x.done ? "taken today, tap to undo" : "not taken yet, tap to mark taken"}`}
              onClick={() => up((n: any) => {
                const it = n.supplements.find((y: any) => y.id === x.id);
                if (it) it.done = !it.done;
              })}
              className={`clay-tile relative text-left border p-3.5 pt-3 min-h-[118px] w-full h-full ${x.done
                ? "border-[#B58A45] bg-gradient-to-b from-[#FFF8E8] to-[#F1E4CC] shadow-[0_10px_22px_-14px_#4A102266]"
                : "border-[#B58A4555] bg-[#FFFCF4] opacity-75"}`}>
              <span className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center ${x.done
                ? "bg-gradient-to-b from-[#C9A86A] to-[#896A43] text-[#FFF8E8] shadow"
                : "border border-[#B58A4566] text-transparent"}`} aria-hidden>
                <Check size={14} strokeWidth={3} />
              </span>
              {x.photo && s.imgUrls[x.photo]
                ? <img src={s.imgUrls[x.photo]} alt={`${x.name} label`} className="w-[62px] h-[42px] object-cover rounded-lg" />
                : <Capsule c1={x.c1 || fc1} c2={x.c2 || fc2} faded={!x.done} />}
              <span className="block font-display font-semibold text-[1.3rem] leading-tight mt-1 pr-5 [overflow-wrap:anywhere]">
                {x.name}
              </span>
              <span className="block text-[.8rem] opacity-60 mt-0.5 pr-6">{x.time} · {x.dose}</span>
            </button>
            <button className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#FFF8E8] border border-[#B58A4566] flex items-center justify-center opacity-70 hover:opacity-100"
              aria-label={`Delete ${x.name}`}
              onClick={() => up((n: any) => { n.supplements = n.supplements.filter((y: any) => y.id !== x.id); })}>
              <Trash2 size={13} /></button>
            </div>
          );
        })}
        {list.length === 0 && <p className="small italic col-span-2">Nothing on the tray yet.</p>}
      </div>
      {adding ? (
        <div className="mt-4 space-y-2">
          <input className="inp" value={name} placeholder="Supplement name…" aria-label="Supplement name" autoFocus
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          <div className="flex gap-2 flex-wrap">
            <input type="time" className="inp !w-[7.5rem]" value={time} aria-label="Supplement time"
              onChange={(e) => setTime(e.target.value)} />
            <input className="inp flex-1 min-w-[110px]" value={dose} placeholder="1 capsule" aria-label="Supplement dose"
              onChange={(e) => setDose(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            <button className="btn btn-ghost" onClick={() => s.pickPhoto((key: string) => setLabelPhoto(key))}>
              <Camera size={14} />{labelPhoto ? "Change label photo" : "Photo of the label"}</button>
            {labelPhoto && s.imgUrls[labelPhoto] && (
              <img src={s.imgUrls[labelPhoto]} alt="Supplement label" className="w-12 h-12 object-cover rounded-lg" />)}
            {s.uploading && <span className="small italic">Placing the label photo…</span>}
          </div>
          <div className="flex gap-2">
            <button className="btn" onClick={add}><Plus size={15} />Add supplement</button>
            <button className="btn btn-ghost" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2 mt-4 flex-wrap">
          <button className="rounded-full border border-[#B58A45] px-7 py-2 text-sm font-bold hover:bg-[#B58A451f] transition"
            onClick={() => setAdding(true)}>Add</button>
          <button className="btn btn-ghost" onClick={() => { setAdding(true); s.pickPhoto((key: string) => setLabelPhoto(key)); }}>
            <Camera size={14} />Add from a photo of the label</button>
        </div>
      )}
    </section>
  );
}
function BigThree({ s }: any) {
  const { p, up } = s;
  return (
    <div className="space-y-2">
      {p.bigThree.map((b: any, i: number) => (
        <div key={i} className="flex items-center gap-3">
          <span className="font-display text-2xl text-[#B58A45] w-6 text-center flex-none">{["I", "II", "III"][i]}</span>
          <input type="checkbox" checked={b.done} aria-label={`Big three ${i + 1} done`}
            onChange={(e) => up((n: any) => { n.bigThree[i].done = e.target.checked; })} />
          <input className={`inp ${b.done ? "line-through opacity-60" : ""}`} value={b.title}
            placeholder={`Big thing ${i + 1}`} aria-label={`Big thing ${i + 1}`}
            onChange={(e) => up((n: any) => { n.bigThree[i].title = e.target.value; })} />
        </div>
      ))}
    </div>
  );
}
function CheckItems({ items, onToggle, onRemove }: any) {
  return (
    <ul className="space-y-2">
      {items.map((it: any) => (
        <li key={it.id} className="clay-row flex items-center gap-2.5">
          <input type="checkbox" checked={it.done} aria-label={it.label || it.name}
            onChange={(e) => onToggle(it.id, e.target.checked)} />
          <span className={`text-sm flex-1 [overflow-wrap:anywhere] ${it.done ? "line-through opacity-55" : ""}`}>
            {it.label || it.name}
          </span>
          {onRemove && (
            <button className="opacity-50 hover:opacity-100 flex-none" aria-label={`Remove ${it.label || it.name}`}
              onClick={() => onRemove(it.id)}><X size={15} /></button>
          )}
        </li>
      ))}
      {items.length === 0 && <li className="small italic">Nothing here yet.</li>}
    </ul>
  );
}
const toggleIn = (up: any, path: string) => (id: string, done: boolean) =>
  up((n: any) => { const it = n[path].find((x: any) => x.id === id); if (it) it.done = done; });
const removeIn = (up: any, path: string) => (id: string) =>
  up((n: any) => { n[path] = n[path].filter((x: any) => x.id !== id); });



/* ---------- Mood board: a messy overlapping bunch of photos ---------- */
const MOOD_ART = [
  { src: moodSareeUrl, alt: "Lotus and green saree mood collage with marigolds, jasmine and diyas" },
  { src: moodBurgundyUrl, alt: "Burgundy mood board with palace arches, lilies, gold jewellery and velvet" },
  { src: palaceUrl, alt: "Mughal miniature palace and lotus garden" },
  { src: jewelleryUrl, alt: "Antique Indian jewellery on burgundy velvet" },
  { src: jhumkaUrl, alt: "Pink lotus jhumka earrings" },
  { src: manuscriptUrl, alt: "Antique manuscript page with floral borders" },
  { src: daakUrl, alt: "Vintage Indian post box with letters and bougainvillea" },
];
const MOOD_SPOTS = [
  { left: "0%", top: "7%", width: "45%", aspect: "3/4", rot: -3, z: 2 },
  { left: "51%", top: "1%", width: "49%", aspect: "3/4", rot: 2, z: 3 },
  { left: "27%", top: "33%", width: "47%", aspect: "4/3", rot: -1.5, z: 6 },
  { left: "1%", top: "55%", width: "41%", aspect: "4/3", rot: 2.5, z: 7 },
  { left: "68%", top: "54%", width: "31%", aspect: "3/4", rot: 3.5, z: 8 },
  { left: "33%", top: "72%", width: "39%", aspect: "4/3", rot: -2.5, z: 9 },
  { left: "56%", top: "38%", width: "30%", aspect: "1/1", rot: -4, z: 5 },
];
function MoodBoard({ s }: any) {
  const { p, up } = s;
  const saved: (string | null)[] = Array.isArray(p.moodBoard) ? p.moodBoard : [];
  const slots = Array.from({ length: Math.max(7, saved.length) }, (_, i) => saved[i] ?? null);
  const hasCustom = slots.some(Boolean);
  const replace = (i: number) => s.pickPhoto((key: string) =>
    up((n: any) => {
      const board = Array.isArray(n.moodBoard) ? [...n.moodBoard] : [];
      while (board.length < 7) board.push(null);
      board[i] = key;
      n.moodBoard = board;
    }));
  const addPhoto = () => s.pickPhoto((key: string) =>
    up((n: any) => {
      const board = Array.isArray(n.moodBoard) ? [...n.moodBoard] : [];
      while (board.length < 7) board.push(null);
      board.push(key);
      n.moodBoard = board;
    }));
  return (
    <div className="min-w-0 w-full max-w-[480px] mx-auto lg:mx-0 lg:justify-self-end">
      <div className="relative h-[480px] sm:h-[540px]" aria-label="Mood board of overlapping photos">
        <Lotus size={118} className="absolute -top-2 left-0 z-30 anim-sway pointer-events-none" />
        <Lotus size={92} color="#E88CA5" className="absolute bottom-0 right-1 z-30 anim-sway pointer-events-none" />
        <span className="absolute top-3 left-[34%] z-40 -rotate-2 px-3.5 py-1.5 font-bold tracking-[.22em] text-[.72rem] text-[#3D1220] shadow-lg"
          style={{
            background: "linear-gradient(160deg,#E9D9B9,#D7C19D)",
            clipPath: "polygon(1% 8%,97% 0,100% 88%,94% 100%,3% 96%,0 30%)",
          }}>MOOD BOARD</span>
        <span className="absolute right-0 top-[46%] z-40 flex flex-col gap-2" aria-hidden>
          {["#D7C19D", "#B76E55", "#C4A3AC", "#4A1022"].map((c, i) => (
            <span key={c} className="pebble w-7 h-7 rounded-full ring-2 ring-[#F6EFDF] shadow"
              style={{ background: c, ["--d" as any]: `${i * 130}ms` }} />
          ))}
        </span>
        {slots.map((key, i) => {
          const spot = MOOD_SPOTS[i % MOOD_SPOTS.length];
          const extra = i >= MOOD_SPOTS.length;
          const art = MOOD_ART[i % MOOD_ART.length];
          const src = key ? s.imgUrls[key] : art.src;
          return (
            <div key={i} className="absolute"
              style={{
                left: spot.left, top: spot.top, width: spot.width, zIndex: extra ? 10 + i : spot.z,
                transform: `rotate(${spot.rot + (extra ? (i % 3) * 3 - 3 : 0)}deg) translate(${extra ? (i % 3) * 10 - 10 : 0}px, ${extra ? (i % 2) * 14 : 0}px)`,
              }}>
              <button onClick={() => replace(i)}
                aria-label={`Replace mood board photo ${i + 1}`}
                title="Tap to replace this photo"
                style={{ ["--d" as any]: `${i * 110}ms` }}
                className="mood-pop group relative block w-full bg-[#FFF8E8] p-1.5 pb-3 shadow-[0_18px_30px_-12px_#2A0A16CC] transition hover:scale-[1.04] hover:z-50 focus-visible:scale-[1.04]">
                {i % 3 === 0 && <span className="washi absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-5 -rotate-3 z-10" aria-hidden />}
                {i % 3 === 1 && <span className="gingham absolute -top-2 right-3 w-14 h-5 rotate-6 z-10 rounded-sm shadow" aria-hidden />}
                <span className="block overflow-hidden" style={{ aspectRatio: spot.aspect }}>
                  {src
                    ? <img src={src} alt={key ? `Your mood board photo ${i + 1}` : art.alt}
                        className="w-full h-full object-cover" />
                    : <span className="flex w-full h-full items-center justify-center bg-[#F1E4CC] font-display italic text-[#79263B] px-2 text-center">
                        Placing your photo…</span>}
                </span>
                <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#4A1022CC] text-[#F6EFDF] flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition" aria-hidden>
                  <Camera size={14} />
                </span>
              </button>
              {(extra || key) && (
                <button aria-label={`Remove mood board photo ${i + 1}`}
                  className="absolute -top-2 -right-2 z-20 w-7 h-7 rounded-full bg-[#4A1022] border border-[#D9B878] text-[#F6EFDF] flex items-center justify-center shadow"
                  onClick={() => up((n: any) => {
                    const board = [...(n.moodBoard || [])];
                    if (i < 7) { while (board.length < 7) board.push(null); board[i] = null; }
                    else board.splice(i, 1);
                    n.moodBoard = board;
                  })}><X size={14} /></button>
              )}
            </div>
          );
        })}
        <input value={p.moodCaption ?? "my 2027 mood ♡"} aria-label="Mood board caption"
          onChange={(e) => up((n: any) => { n.moodCaption = e.target.value; })}
          className="absolute bottom-1 left-0 z-40 w-[55%] -rotate-2 bg-transparent font-hand font-semibold text-[1.65rem] leading-none text-[#F1E4CC] outline-none [overflow-wrap:anywhere]"
          style={{ textShadow: "0 2px 10px #2A0A16" }} />
      </div>
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <p className="small italic flex-1 min-w-[150px]">Tap any photo to replace it with yours.</p>
        <button className="btn btn-gold !py-2 !px-3.5 !text-[.78rem]" onClick={addPhoto} disabled={s.uploading}>
          <Camera size={14} />{s.uploading ? "Adding…" : "Add a photo"}</button>
        {hasCustom && (
          <button className="btn btn-ghost !py-2 !px-3.5 !text-[.78rem]"
            onClick={() => up((n: any) => { n.moodBoard = [null, null, null, null, null, null, null]; })}>
            Reset board</button>
        )}
      </div>
      {s.uploadError && <p className="text-sm font-bold mt-1 text-[#E88CA5]">{s.uploadError}</p>}
    </div>
  );
}

/* ---------- India time (IST) ---------- */
function IndiaClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true,
  }).format(now).toUpperCase();
  return (
    <p className="mt-1.5 flex items-center gap-2 text-sm text-[#E8D5B0]">
      <Clock size={15} className="text-[#D9B878] flex-none" aria-hidden />
      <span className="font-display text-xl leading-none tabular-nums">{time}</span>
      <span className="text-[.68rem] uppercase tracking-[.22em] text-[#D9B878]">IST · India time</span>
    </p>
  );
}
const indiaGreeting = (hour: number) =>
  hour >= 5 && hour < 12 ? "Good morning"
  : hour >= 12 && hour < 17 ? "Good afternoon"
  : hour >= 17 && hour < 21 ? "Good evening"
  : "Good night";

/* Hero scene from the original file, desi version: aurora drift,
   drifting clouds, flapping birds, twinkling stars, swaying
   marigold garlands, sliding water waves, rising bubbles and
   diya smoke over the palace. */
function HeroScene() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <span className="hero-aurora left-[4%] -top-[18%] bg-[#C94F73]" />
      <span className="hero-aurora right-[2%] top-[6%] bg-[#27676A]" style={{ animationDelay: "-6s" }} />
      <span className="hero-aurora left-[38%] -bottom-[30%] bg-[#B58A45]" style={{ animationDelay: "-11s" }} />
      {Array.from({ length: 26 }).map((_, i) => (
        <span key={`star-${i}`} className="hero-star" style={{
          left: `${(i * 41 + 5) % 98}%`, top: `${(i * 23) % 52}%`,
          width: i % 4 === 0 ? 4 : 2.5, height: i % 4 === 0 ? 4 : 2.5,
          animationDuration: `${2.2 + (i % 5) * 0.7}s`, animationDelay: `${(i % 7) * 0.4}s`,
        }} />
      ))}
      {[[8, 300, 74], [22, 220, 96], [4, 170, 58]].map(([top, w, dur], i) => (
        <span key={`cloud-${i}`} className="hero-cloud" style={{
          top: `${top}%`, left: 0, width: w, height: 44,
          animationDuration: `${dur}s`, animationDelay: `${-i * 27}s`,
        }} />
      ))}
      {[[16, 46, 0], [24, 58, -19], [11, 66, -38]].map(([top, dur, delay], i) => (
        <span key={`bird-${i}`} className="hero-bird" style={{ top: `${top}%`, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
          <svg width={i === 0 ? 34 : 24} height="16" viewBox="0 0 34 16">
            <path className="wing" d="M17 13 Q8 2 1 6 Q9 8 17 13Z" fill="#2A0A16" opacity=".75" />
            <path className="wing wing-r" d="M17 13 Q26 2 33 6 Q25 8 17 13Z" fill="#2A0A16" opacity=".75" />
          </svg>
        </span>
      ))}
      {[6, 17, 84, 94].map((left, g) => (
        <span key={`garland-${g}`} className="hero-garland flex flex-col items-center gap-[3px]"
          style={{ left: `${left}%`, animationDelay: `${g * 0.8}s` }}>
          {Array.from({ length: 7 - (g % 3) }).map((_, i) => (
            <span key={i} className="rounded-full shadow" style={{
              width: i % 2 ? 11 : 14, height: i % 2 ? 11 : 14,
              background: ["#E08A1E", "#E9C87E", "#C94F73", "#B76E55"][i % 4],
            }} />
          ))}
        </span>
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={`bubble-${i}`} className="hero-bubble" style={{
          left: `${52 + ((i * 17) % 44)}%`, width: 6 + (i % 3) * 4, height: 6 + (i % 3) * 4,
          animationDuration: `${5 + (i % 4)}s`, animationDelay: `${i * 0.9}s`,
        }} />
      ))}
      {[0, 1, 2].map((i) => (
        <span key={`smoke-${i}`} className="hero-smoke" style={{
          left: "3.5%", bottom: "12%", width: 26, height: 26, animationDelay: `${i * 2}s`,
        }} />
      ))}
      <svg className="hero-waves" height="34" viewBox="0 0 1200 34" preserveAspectRatio="none" aria-hidden>
        <path d="M0 20 Q75 4 150 20 T300 20 T450 20 T600 20 T750 20 T900 20 T1050 20 T1200 20 V34 H0Z"
          fill="#27676A" opacity=".55" />
        <path d="M0 26 Q75 12 150 26 T300 26 T450 26 T600 26 T750 26 T900 26 T1050 26 T1200 26 V34 H0Z"
          fill="#B58A45" opacity=".4" />
      </svg>
    </div>
  );
}

/* ---------- Hydration: one big glass ---------- */
function HydrationGlass({ water, goal, pouring, onPour }: any) {
  const frac = Math.min(1, Math.max(0, water / Math.max(1, goal)));
  const innerH = 174;
  return (
    <button type="button" onClick={onPour} aria-label="Pour a glass of water"
      title="Tap the glass to pour"
      className="relative flex-none w-[148px] sm:w-[164px] cursor-pointer">
      <svg viewBox="0 0 260 292" className="w-full block overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="glassWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8FC7C0" />
            <stop offset="55%" stopColor="#3E8A8C" />
            <stop offset="100%" stopColor="#27676A" />
          </linearGradient>
          <clipPath id="bigGlassClip">
            <path d="M78 88 L182 88 L172 252 Q170 264 158 264 L102 264 Q90 264 88 252 Z" />
          </clipPath>
        </defs>
        <ellipse cx="130" cy="278" rx="58" ry="8" fill="#4A1022" opacity=".18" />
        {/* the water, rising as glasses are poured */}
        <g clipPath="url(#bigGlassClip)">
          <g className="glass-water"
            style={{
              transform: `translateY(${(1 - frac) * innerH}px)`,
              transitionDelay: pouring ? ".32s" : "0s",
            }}>
            <rect x="66" y="90" width="128" height={innerH} fill="url(#glassWater)" />
            <path className="glass-wave" fill="#BFE0DC" opacity=".75"
              d="M42 92 Q54 84 66 92 T90 92 T114 92 T138 92 T162 92 T186 92 T210 92 T234 92 V104 H42 Z" />
            <path className="glass-wave glass-wave-back" fill="#EAF6F2" opacity=".5"
              d="M42 95 Q54 88 66 95 T90 95 T114 95 T138 95 T162 95 T186 95 T210 95 T234 95 V106 H42 Z" />
            {frac > 0.18 && [104, 126, 150].map((x, i) => (
              <circle key={x} className="glass-bubble" cx={x} cy={198 - i * 12} r={3.4 - i * 0.6}
                fill="#EAF6F2" opacity=".8" style={{ animationDelay: `${i * 1.15}s` }} />
            ))}
            {pouring > 0 && [118, 132, 146, 158].map((x, i) => (
              <circle key={`p-${x}`} className="pour-bubble" cx={x} cy={112} r={3 - (i % 2) * 0.7}
                fill="#EAF6F2" style={{ animationDelay: `${0.4 + i * 0.13}s` }} />
            ))}
          </g>
          {/* measure ticks, one per glass in the goal */}
          {Array.from({ length: Math.max(0, goal - 1) }).map((_, i) => {
            const y = 264 - ((i + 1) / goal) * innerH;
            const rx = 182 - ((264 - y) / innerH) * 10;
            return <line key={i} x1={rx - 13} x2={rx - 4} y1={y} y2={y} strokeWidth="2.4"
              strokeLinecap="round" stroke={i + 1 <= water ? "#E9C87E" : "#B58A45"} opacity={i + 1 <= water ? .95 : .45} />;
          })}
          <path d="M92 100 L98 246" stroke="#FFFFFF" strokeOpacity=".4" strokeWidth="7" strokeLinecap="round" />
        </g>
        {/* glass outline */}
        <path d="M72 80 L188 80 L176 254 Q174 272 156 272 L104 272 Q86 272 84 254 Z"
          fill="#FFFFFF" fillOpacity=".14" stroke="#896A43" strokeWidth="3.5" strokeLinejoin="round" />
        <ellipse cx="130" cy="80" rx="58" ry="7" fill="none" stroke="#B58A45" strokeWidth="3" />
        {/* carafe tipping over the rim, stream and splash */}
        {pouring > 0 && (
          <g key={pouring}>
            <rect className="glass-stream" x="140" y="34" width="5.5" height="52" rx="2.7" fill="#7FB5B0" />
            <ellipse className="glass-splash" cx="143" cy="90" rx="19" ry="5.5" fill="none"
              stroke="#27676A" strokeWidth="2.5" />
            <g transform="translate(196 40)">
              <g className="glass-carafe">
                <path d="M-16 -36 L20 -36 L28 -10 Q40 14 25 33 Q11 48 -13 44 Q-35 38 -35 13 Q-35 -10 -16 -36 Z"
                  fill="#BFE0DC" fillOpacity=".5" stroke="#27676A" strokeWidth="2.6" />
                <path d="M-33 8 Q0 -2 34 8 Q32 40 2 42 Q-28 40 -33 8 Z" fill="#27676A" opacity=".6" />
                <path d="M-16 -36 L-40 -27 L-26 -15 Z" fill="#BFE0DC" fillOpacity=".65" stroke="#27676A" strokeWidth="2.4" strokeLinejoin="round" />
                <path d="M27 -22 Q48 -15 39 10" fill="none" stroke="#27676A" strokeWidth="3.2" strokeLinecap="round" />
                <ellipse cx="2" cy="-36" rx="18" ry="4.5" fill="#EFF7F3" stroke="#27676A" strokeWidth="2.2" />
              </g>
            </g>
          </g>
        )}
      </svg>
      <span className="absolute left-1/2 -translate-x-1/2 bottom-[13%] opacity-75 pointer-events-none" aria-hidden>
        <Lotus size={46} color="#F1E4CC" />
      </span>
    </button>
  );
}

/* ---------- Overview ---------- */
function Overview({ s }: any) {
  const { p, up, go } = s;
  const [snow, setSnow] = useState(false);
  const [pouring, setPouring] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const [bName, setBName] = useState(""); const [bDate, setBDate] = useState(addDays(s.indiaToday, 14));
  const [bAge, setBAge] = useState("");
  const [tripName, setTripName] = useState(""); const [tripDate, setTripDate] = useState(addDays(s.indiaToday, 30));
  const [sealedMsg, setSealedMsg] = useState("");
  const [breathPhase, setBreathPhase] = useState(0);
  const [breathLeft, setBreathLeft] = useState(0);
  useEffect(() => {
    if (!breathing) return;
    const durations = [4000, 4000, 6000];
    const t = setTimeout(() => setBreathPhase((i) => (i + 1) % 3), durations[breathPhase]);
    return () => clearTimeout(t);
  }, [breathing, breathPhase]);
  // The chosen session length counts down and logs itself at the end.
  useEffect(() => {
    if (!breathing) return;
    let last = Date.now();
    const t = setInterval(() => {
      const n = Math.floor((Date.now() - last) / 1000);
      if (n > 0) { last += n * 1000; setBreathLeft((v) => Math.max(0, v - n)); }
    }, 250);
    return () => clearInterval(t);
  }, [breathing]);
  useEffect(() => {
    if (breathing && breathLeft === 0) {
      setBreathing(false);
      up((n: any) => { n.breatheDone += 1; });
      s.celebrate?.("Breathing pause complete");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breathing, breathLeft]);
  const [cName, setCName] = useState(""); const [cDate, setCDate] = useState(addDays(s.indiaToday, 30));
  const [planTime, setPlanTime] = useState("12:00"); const [planTitle, setPlanTitle] = useState("");
  const indiaToday = s.indiaToday;
  const todayPlan = p.schedule[indiaToday] || [];
  const indiaYear = parseKey(indiaToday).getFullYear();
  const daysInYear = Math.round((parseKey(`${indiaYear + 1}-01-01`).getTime() - parseKey(`${indiaYear}-01-01`).getTime()) / 86400000);
  const dayOfYear = Math.round((parseKey(indiaToday).getTime() - parseKey(`${indiaYear}-01-01`).getTime()) / 86400000) + 1;
  const medals = p.challenges.reduce((sum: number, c: any) =>
    sum + [3, 7, 14, 30, 60, 100].filter((t) => c.days >= t).length, 0);
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(indiaToday, i - 6));
  const reading = p.books.filter((b: any) => b.status === "reading");
  const daysUntil = (d: string) => Math.round((parseKey(d).getTime() - parseKey(indiaToday).getTime()) / 86400000);
  const whenLabel = (d: string) => {
    const n = daysUntil(d);
    return n === 0 ? "today" : n === 1 ? "tomorrow" : n > 1 ? `in ${n} days`
      : n === -1 ? "yesterday" : `${-n} days ago`;
  };
  // Birthdays come back every year: a passed date rolls to its next
  // year (and the age with it) instead of counting into negative days.
  const nextBirthday = (b: any) => {
    let date = b.date;
    let age = b.age;
    while (daysUntil(date) < 0) {
      const d = parseKey(date);
      date = toKey(new Date(d.getFullYear() + 1, d.getMonth(), d.getDate()));
      if (age) age += 1;
    }
    return { date, age };
  };

  return (
    <div>
      {/* Hero */}
      <div className="relative overflow-hidden rounded-[22px] gold-frame velvet">
        <img src={palaceUrl} alt="Mughal miniature palace with jharokha windows, brass lanterns, a peacock and a lotus garden at dusk"
          className="absolute inset-0 w-full h-full object-cover opacity-55 anim-kenburns" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#380B1AE8] via-[#4A1022B8] to-transparent" />
        <HeroScene />
        {snow && [[4, 150], [26, 110], [48, 170], [72, 120], [88, 140]].map(([left, w], i) => (
          <span key={i} className="snow-cap" style={{ left: `${left}%`, width: w, animationDelay: `${i * 0.14}s` }} aria-hidden />
        ))}
        {snow && Array.from({ length: 72 }).map((_, i) => (
          <span key={i} className="petal" style={{
            left: `${(i * 37 + (i % 5) * 3) % 100}%`,
            animationDuration: `${3.2 + (i % 7) * 0.55}s`,
            animationDelay: `${-((i * 0.53) % 6)}s`,
            ["--drift" as any]: `${(i % 2 ? 1 : -1) * (26 + (i % 4) * 16)}px`,
            opacity: 0.55 + (i % 4) * 0.15,
          }}><Lotus size={i % 4 === 0 ? 34 : i % 3 === 0 ? 26 : 18 + (i % 3) * 4}
            color={i % 3 ? "#E88CA5" : i % 4 === 0 ? "#FFF3D6" : "#F6EFDF"} /></span>
        ))}
        {snow && Array.from({ length: 40 }).map((_, i) => (
          <span key={`dust-${i}`} className="petal" style={{
            left: `${(i * 53 + 7) % 100}%`,
            animationDuration: `${2.4 + (i % 5) * 0.4}s`,
            animationDelay: `${-((i * 0.37) % 4)}s`,
            ["--drift" as any]: `${(i % 2 ? -1 : 1) * (18 + (i % 3) * 12)}px`,
          }}>
            <span className="block rounded-full bg-[#E9C87E] shadow-[0_0_8px_#E9C87E]"
              style={{ width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2 }} />
          </span>
        ))}
        <div className="relative p-5 sm:p-8 grid gap-6 lg:grid-cols-[1.02fr_.98fr] items-center">
          <div className="max-w-2xl min-w-0">
          <div className="flex items-start justify-between gap-4">
            <p className="font-display italic text-[#D9B878] text-lg">Desi · the royal journal</p>
            <button className={`chip ${snow ? "chip-on" : ""}`} onClick={() => setSnow(!snow)} aria-pressed={snow}>
              <Snowflake size={14} />Snow
            </button>
          </div>
          <h1 className="font-display font-semibold leading-[1.02] mt-2 text-[clamp(2.4rem,7vw,4.4rem)]">
            2027, the year of {p.word ? p.word.toLowerCase() : "expansion"}
          </h1>
          <p className="font-display italic text-xl mt-3 text-[#F1E4CC]">
            {indiaGreeting(s.indiaHour)}{p.name ? `, ${p.name}` : ""}. {fmtDay(indiaToday)}.
          </p>
          <IndiaClock />
          {p.intention && <p className="mt-2 text-sm leading-relaxed text-[#E8D5B0] italic [overflow-wrap:anywhere]">“{p.intention}”</p>}
          <div className="flex flex-wrap items-center gap-5 mt-6">
            <div className="min-w-[200px] flex-1 max-w-xs">
              <div className="flex justify-between text-xs uppercase tracking-widest text-[#D9B878]">
                <span>{indiaYear} progress</span><span>Day {dayOfYear} · {Math.round(dayOfYear / daysInYear * 100)}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/15 mt-1.5 overflow-hidden">
                <div className="bar-slide h-full rounded-full bg-gradient-to-r from-[#B66E76] via-[#D9B878] to-[#B58A45]"
                  style={{ width: `${dayOfYear / daysInYear * 100}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="relative medal-float inline-flex">
                <span className="medal-orbit" aria-hidden />
                <Ring pct={medals / 12} label={<CountUp value={medals} />} sub="medals" />
              </span>
              <p className="small max-w-[150px]">
                <span className="font-display italic text-base text-[#E9C87E] block">
                  Pearl level · {medals >= 10 ? "Maharani pearl" : medals >= 6 ? "Golden pearl" : medals >= 3 ? "Rose pearl" : medals >= 1 ? "Young pearl" : "Pearl seed"}
                </span>
                Medals earned across your challenges, at 3, 7, 14, 30, 60 and 100 days.</p>
            </div>
          </div>
          </div>
          <MoodBoard s={s} />
        </div>
      </div>

      <div className="grid gap-5 mt-6 md:grid-cols-2 xl:grid-cols-3 items-start">
        <Card title="Today" icon={CalendarDays}>
          <p className="font-display italic text-lg">{fmtDay(indiaToday)}</p>
          <p className="small mt-1">{todayPlan.filter((x: any) => x.done).length} of {todayPlan.length} blocks complete.
            The one thing: <em>{p.oneThing || "not set"}</em></p>
          <DayEvents p={p} date={indiaToday} />
          <button className="btn mt-3" onClick={() => { up((n: any) => { n.date = indiaToday; }); go("Today"); }}>Open Today</button>
        </Card>

        <Card title="Tasks · Habits · Goals" icon={Target}>
          <div className="flex flex-wrap justify-center gap-4">
            {([
              ["Tasks", todayPlan.length ? todayPlan.filter((x: any) => x.done).length / todayPlan.length : 0,
                `${todayPlan.filter((x: any) => x.done).length}/${todayPlan.length}`],
              ["Habits", p.habits.length ? p.habits.filter((h: any) => h.days[indiaToday]).length / p.habits.length : 0,
                `${p.habits.filter((h: any) => h.days[indiaToday]).length}/${p.habits.length}`],
              ["Goals", p.goals.length ? p.goals.reduce((a: number, g: any) => a + Math.min(1, g.current / Math.max(1, g.target)), 0) / p.goals.length : 0,
                `${p.goals.length ? Math.round(p.goals.reduce((a: number, g: any) => a + Math.min(1, g.current / Math.max(1, g.target)), 0) / p.goals.length * 100) : 0}%`],
            ] as const).map(([label, pct, text]) => (
              <div key={label} className="text-center">
                <Ring pct={pct} label={text} sub={label} />
              </div>
            ))}
          </div>
          <p className="small italic text-center mt-2">Today's tasks, today's habits, and the year's goals.</p>
        </Card>

        <Card title="Daily check-in" icon={Heart}>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button key={m} className={`chip capitalize ${p.mood === m ? "chip-on" : ""}`}
                onClick={() => up((n: any) => {
                  n.mood = m;
                  n.checkins = { ...(n.checkins || {}), [indiaToday]: { mood: m, energy: n.energy } };
                })}>{m}</button>
            ))}
          </div>
          <label className="small block mt-4">Energy — {p.energy} of 10</label>
          <input type="range" min={1} max={10} value={p.energy} aria-label="Energy"
            onChange={(e) => up((n: any) => {
              n.energy = Number(e.target.value);
              n.checkins = { ...(n.checkins || {}), [indiaToday]: { mood: n.mood, energy: n.energy } };
            })} />
          <label className="small block mt-3">How fulfilled do you feel today? — {p.fulfilled} of 10</label>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {Array.from({ length: 10 }).map((_, i) => (
              <button key={i} aria-label={`Fulfilled ${i + 1} of 10`}
                className={`w-8 h-8 rounded-full border font-display font-bold text-sm ${p.fulfilled === i + 1 ? "bg-[#65172B] text-[#F6EFDF] border-[#B58A45]" : "border-[#B58A4566]"}`}
                onClick={() => up((n: any) => { n.fulfilled = i + 1; })}>{i + 1}</button>
            ))}
          </div>
        </Card>

        <Card title="Hydration" icon={Droplets}>
          <div className="flex items-center gap-4">
            <HydrationGlass water={p.water} goal={p.waterGoal || 8} pouring={pouring}
              onPour={() => {
                const ts = Date.now();
                setPouring(ts);
                window.setTimeout(() => setPouring((cur: number) => (cur === ts ? 0 : cur)), 1750);
                if (p.water + 1 >= (p.waterGoal || 8) && p.water < (p.waterGoal || 8)) s.celebrate?.("Fully hydrated");
                up((n: any) => { n.water = Math.min(20, n.water + 1); });
              }} />
            <div className="min-w-0">
              <p className="font-display text-5xl font-semibold leading-none">
                {p.water}<span className="text-2xl opacity-60"> of {p.waterGoal || 8}</span>
              </p>
              <p className="small mt-1">glasses today</p>
              <div className="flex gap-2 mt-4 flex-wrap">
                <button className="btn" onClick={() => {
                  const ts = Date.now();
                  setPouring(ts);
                  window.setTimeout(() => setPouring((cur: number) => (cur === ts ? 0 : cur)), 1750);
                  if (p.water + 1 >= (p.waterGoal || 8) && p.water < (p.waterGoal || 8)) s.celebrate?.("Fully hydrated");
                  up((n: any) => { n.water = Math.min(20, n.water + 1); });
                }}>
                  <Plus size={15} />Pour a glass</button>
                <button className="btn btn-ghost" aria-label="One glass less"
                  onClick={() => up((n: any) => { n.water = Math.max(0, n.water - 1); })}>
                  <Minus size={15} />One less</button>
              </div>
              <p className="small italic mt-3">
                {p.water >= (p.waterGoal || 8)
                  ? "The glass is full — fully hydrated, glowing."
                  : `${(p.waterGoal || 8) - p.water} more ${(p.waterGoal || 8) - p.water === 1 ? "glass" : "glasses"} fills it to your goal.`}
              </p>
            </div>
          </div>
        </Card>

        <Card title="Today's plan" icon={Clock}>
          {p.dayClosed ? (
            <div>
              <p className="font-display italic text-lg">The day is closed, beautifully.</p>
              <p className="small mt-1">{todayPlan.filter((x: any) => x.done).length} blocks done, mood {p.mood}, {p.water} glasses of water.</p>
              {p.dayWin && <p className="font-display italic text-lg mt-2">One win from today: {p.dayWin}</p>}
              <button className="btn btn-ghost mt-3" onClick={() => up((n: any) => { n.dayClosed = false; })}>Reopen the day</button>
            </div>
          ) : (
            <>
              <ul className="space-y-2">
                {todayPlan.map((it: any) => (
                  <li key={it.id} className="clay-row flex items-center gap-2.5">
                    <input type="checkbox" checked={it.done} aria-label={it.title}
                      onChange={(e) => up((n: any) => {
                        const x = n.schedule[indiaToday].find((y: any) => y.id === it.id); if (x) x.done = e.target.checked;
                      })} />
                    <span className="text-xs font-bold text-[#896A43] w-11 flex-none">{it.time}</span>
                    <span className={`text-sm flex-1 [overflow-wrap:anywhere] ${it.done ? "line-through opacity-55" : ""}`}>{it.title}</span>
                  </li>
                ))}
                {todayPlan.length === 0 && <li className="small italic">A blank page of a day.</li>}
              </ul>
              <div className="flex gap-2 mt-3">
                <input type="time" className="inp !w-[7.5rem] flex-none" value={planTime} aria-label="Plan time"
                  onChange={(e) => setPlanTime(e.target.value)} />
                <input className="inp" value={planTitle} placeholder="Add to today…" aria-label="Add to today"
                  onChange={(e) => setPlanTitle(e.target.value)} />
                <button className="btn flex-none" onClick={() => {
                  if (!planTitle.trim()) return;
                  up((n: any) => { (n.schedule[indiaToday] ||= []).push({ id: uid(), time: planTime, title: planTitle.trim(), area: "Mind", done: false }); });
                  setPlanTitle("");
                }}><Plus size={15} />Add</button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <button className="btn btn-ghost" disabled={todayPlan.every((x: any) => x.done)}
                  onClick={() => up((n: any) => {
                  const tmr = addDays(indiaToday, 1);
                  const open = (n.schedule[indiaToday] || []).filter((x: any) => !x.done);
                  n.schedule[indiaToday] = (n.schedule[indiaToday] || []).filter((x: any) => x.done);
                  n.schedule[tmr] = [...(n.schedule[tmr] || []), ...open];
                })}>Move unfinished to tomorrow</button>
                <button className="btn btn-gold" onClick={() => {
                  up((n: any) => { n.dayClosed = true; }); s.celebrate?.("The day is closed, beautifully");
                }}>Close the day</button>
              </div>
              <label className="small block mt-3">One win from today</label>
              <input className="inp mt-1" value={p.dayWin || ""} placeholder="One win from today…" aria-label="One win from today"
                onChange={(e) => up((n: any) => { n.dayWin = e.target.value; })} />
            </>
          )}
        </Card>

        <Card title="Looking back · looking ahead" icon={Hourglass}>
          {([["Yesterday", addDays(indiaToday, -1)], ["Tomorrow", addDays(indiaToday, 1)]] as const).map(([label, d]) => {
            const items = p.schedule[d] || [];
            const pct = items.length ? Math.round(items.filter((x: any) => x.done).length / items.length * 100) : 0;
            return (
              <button key={label} className="block w-full text-left mb-3 last:mb-0"
                onClick={() => { up((n: any) => { n.date = d; }); go("Today"); }}>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display font-semibold text-lg">{label} · {fmtShort(d)}</span>
                  <span className="font-display font-bold text-xl text-[#79263B]">{pct}% done</span>
                </span>
                <span className="block h-2 rounded-full bg-[#B58A4533] mt-1 overflow-hidden">
                  <span className="block h-full bg-gradient-to-r from-[#79263B] to-[#B58A45]" style={{ width: `${pct}%` }} />
                </span>
                <span className="small block mt-1">
                  {items.length ? items.map((x: any) => `${x.time} ${x.title}`).join(" · ") : "An open day."}
                </span>
              </button>
            );
          })}
        </Card>

        <Card title="Focus" icon={Flame} velvet>
          <FocusTimer onLog={() => up((n: any) => { n.focusGarden += 1; })} />
          <p className="small text-center mt-2">{p.focusGarden} sessions in your focus garden.</p>
        </Card>

        <StepsCard s={s} />

        <SleepCard s={s} />

        <Card title="Breathe" icon={Wind}>
          <div className="flex items-center gap-5">
            <div className={`w-24 h-24 rounded-full flex-none flex items-center justify-center bg-gradient-to-br from-[#B66E76] to-[#65172B] text-[#F6EFDF] ${breathing ? "anim-breathe" : ""}`}
              style={breathing ? { animationDuration: "14s" } : undefined}>
              <Lotus size={44} color="#F6EFDF" />
            </div>
            <div>
              <div className="flex gap-2 flex-wrap">
                {[2, 5, 10].map((m) => (
                  <button key={m} className={`chip ${p.breatheMin === m ? "chip-on" : ""}`}
                    onClick={() => { up((n: any) => { n.breatheMin = m; }); if (breathing) setBreathLeft(m * 60); }}>{m} min</button>
                ))}
              </div>
              <p className="font-display italic text-2xl mt-3" aria-live="polite">
                {breathing
                  ? `${["Breathe in…", "Hold…", "Breathe out…"][breathPhase]} ${Math.floor(breathLeft / 60)}:${String(breathLeft % 60).padStart(2, "0")}`
                  : "Ready when you are"}</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                <button className="btn" onClick={() => {
                  if (!breathing) setBreathLeft((p.breatheMin || 5) * 60);
                  setBreathing(!breathing); setBreathPhase(0);
                }}>
                  {breathing ? "Stop" : "Begin"}</button>
                <button className="btn btn-ghost" onClick={() => up((n: any) => { n.breatheDone += 1; })}>Log</button>
              </div>
              <p className="small mt-2">{p.breatheDone} breathing pauses taken · {p.breatheMin} min sessions.</p>
            </div>
          </div>
        </Card>

        <Card title="Challenges" icon={Trophy}>
          <ul className="space-y-3">
            {p.challenges.map((c: any) => {
              const next = [3, 7, 14, 30, 60, 100].find((t) => c.days < t);
              return (
                <li key={c.id}>
                  <div className="flex items-center gap-2.5">
                    <input type="checkbox" checked={c.doneToday} aria-label={`${c.name} today`}
                      onChange={(e) => {
                        const nextDays = c.days + (e.target.checked ? 1 : -1);
                        if (e.target.checked && [3, 7, 14, 30, 60, 100].includes(nextDays))
                          s.celebrate?.(`Medal earned — ${nextDays} days of ${c.name}`);
                        up((n: any) => {
                          const x = n.challenges.find((y: any) => y.id === c.id);
                          x.days = Math.max(0, x.days + (e.target.checked ? 1 : -1));
                          x.doneToday = e.target.checked;
                        });
                      }} />
                    <span className="text-sm flex-1 [overflow-wrap:anywhere]">{c.name}</span>
                    <span className="font-display font-bold text-lg">{c.days} days</span>
                  </div>
                  <p className="small ml-8">{next ? `Next medal at ${next} days` : "Every medal earned"} · {[3,7,14,30,60,100].map((t) => c.days >= t ? "●" : "○").join(" ")}</p>
                  {c.slipped ? (
                    <div className="flex gap-2 ml-8 mt-1.5 flex-wrap">
                      <button className="btn btn-gold !py-1.5" onClick={() => up((n: any) => {
                        n.challenges.find((y: any) => y.id === c.id).slipped = false;
                      })}>Keep my streak</button>
                      <button className="btn btn-ghost !py-1.5" onClick={() => up((n: any) => {
                        const x = n.challenges.find((y: any) => y.id === c.id);
                        x.days = 0; x.doneToday = false; x.slipped = false;
                      })}>Start again today</button>
                    </div>
                  ) : (
                    <button className="small italic underline ml-8 mt-0.5" onClick={() => up((n: any) => {
                      n.challenges.find((y: any) => y.id === c.id).slipped = true;
                    })}>I slipped</button>
                  )}
                </li>
              );
            })}
          </ul>
          <AddRow placeholder="New challenge…" onAdd={(v: string) =>
            up((n: any) => n.challenges.push({ id: uid(), name: v, days: 0, doneToday: false }))} />
        </Card>

        <Card title="Groceries & meals" icon={ShoppingBasket}>
          <label className="small">Tonight's meal</label>
          <input className="inp mt-1 mb-3" value={p.meal} aria-label="Tonight's meal"
            onChange={(e) => up((n: any) => { n.meal = e.target.value; })} />
          <CheckItems items={p.groceries} onToggle={toggleIn(up, "groceries")} onRemove={removeIn(up, "groceries")} />
          <AddRow placeholder="Add to the market list…" onAdd={(v: string) =>
            up((n: any) => n.groceries.push({ id: uid(), name: v, done: false }))} />
        </Card>

        <SupplementsCard s={s} />

        <Card title="People I love" icon={Heart}>
          <ul className="space-y-3">
            {p.people.map((person: any) => (
              <li key={person.id}>
                <div className="flex items-center gap-2.5">
                  <input type="checkbox" checked={person.done} aria-label={`Gesture for ${person.name} done`}
                    onChange={(e) => up((n: any) => { n.people.find((y: any) => y.id === person.id).done = e.target.checked; })} />
                  <span className="font-display font-semibold text-lg flex-1">{person.name}</span>
                  <button className="opacity-50 hover:opacity-100" aria-label={`Remove ${person.name}`}
                    onClick={() => up((n: any) => { n.people = n.people.filter((y: any) => y.id !== person.id); })}>
                    <Trash2 size={15} /></button>
                </div>
                <input className="inp mt-1 ml-0" value={person.gesture} aria-label={`Small gesture for ${person.name}`}
                  placeholder="A small gesture…"
                  onChange={(e) => up((n: any) => { n.people.find((y: any) => y.id === person.id).gesture = e.target.value; })} />
              </li>
            ))}
          </ul>
          <AddRow placeholder="Add someone you love…" onAdd={(v: string) =>
            up((n: any) => n.people.push({ id: uid(), name: v, gesture: "", done: false }))} />
        </Card>

        <Card title="Life balance" icon={Gem}>
          <Wheel ratings={p.ratings} size={190} />
          <p className="small mt-1 mb-2">Rate each area of your life</p>
          <div className="space-y-1.5">
            {AREAS.map((a) => (
              <div key={a} className="flex items-center gap-2">
                <span className="text-xs w-24 flex-none">{a}</span>
                <input type="range" min={1} max={10} value={p.ratings[a]} aria-label={`Rate ${a}`}
                  onChange={(e) => up((n: any) => { n.ratings[a] = Number(e.target.value); })} />
                <span className="font-display font-bold w-5 text-right">{p.ratings[a]}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-ghost w-full mt-3" onClick={() => go("Goals")}>Tend the wheel in Goals</button>
        </Card>

        <Card title="Habits, last 7 days" icon={Flower2}>
          <div className="space-y-1.5 overflow-x-auto no-scrollbar">
            {p.habits.slice(0, 6).map((h: any) => (
              <div key={h.id} className="flex items-center gap-2 min-w-[260px]">
                <span className="text-xs flex-1 truncate">{h.name}</span>
                {last7.map((d) => (
                  <button key={d} aria-label={`${h.name} on ${fmtShort(d)}`}
                    className={`clay-tile w-6 h-6 border flex-none ${h.days[d] ? "bg-[#65172B] text-[#F6EFDF]" : "bg-[#FFF9EC]"}`}
                    onClick={() => up((n: any) => {
                      const x = n.habits.find((y: any) => y.id === h.id);
                      if (x.days[d]) delete x.days[d]; else x.days[d] = true;
                    })}>{h.days[d] ? <Check size={13} className="mx-auto" /> : null}</button>
                ))}
              </div>
            ))}
            {p.habits.length === 0 && <p className="small italic">No habits yet — plant one in Habits.</p>}
          </div>
          <button className="btn btn-ghost mt-3" onClick={() => go("Habits")}>All habits</button>
        </Card>

        <Card title="Birthdays" icon={Cake}>
          <ul className="space-y-2">
            {p.birthdays.map((b: any) => (
              <li key={b.id} className="flex items-center gap-2 text-sm">
                <button aria-label={b.lit ? `Blow out ${b.name}'s cake` : `Tap a cake to light it for ${b.name}`}
                  title="Tap a cake to light it"
                  className="relative flex-none w-10 h-10 rounded-full border border-[#B58A4566] flex items-center justify-center bg-[#FFF8E8]"
                  onClick={() => {
                    const lighting = !b.lit;
                    up((n: any) => { n.birthdays.find((y: any) => y.id === b.id).lit = lighting; });
                    if (lighting) s.celebrate?.(`Happy birthday, ${b.name}`);
                  }}>
                  <Cake size={19} className="text-[#79263B]" />
                  {b.lit && <Flame size={15} className="cake-flame absolute -top-2 text-[#E9B44C]" fill="#E9B44C" />}
                </button>
                <span className="min-w-0 flex-1">
                  <span className="font-display font-semibold text-base block leading-tight">{b.name}
                    {nextBirthday(b).age ? <span className="small font-normal"> · turning {nextBirthday(b).age}</span> : null}</span>
                  <span className="small">{fmtShort(nextBirthday(b).date)} · {whenLabel(nextBirthday(b).date)}{b.gift ? ` · ${b.gift}` : ""}</span>
                </span>
                <button className="opacity-50 hover:opacity-100 flex-none" aria-label={`Remove ${b.name}'s birthday`}
                  onClick={() => up((n: any) => { n.birthdays = n.birthdays.filter((y: any) => y.id !== b.id); })}>
                  <X size={15} /></button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 mt-3 flex-wrap">
            <input className="inp flex-1 min-w-[110px]" value={bName} placeholder="Name" aria-label="Birthday name"
              onChange={(e) => setBName(e.target.value)} />
            <input type="date" className="inp !w-[9.5rem]" value={bDate} aria-label="Birthday date"
              onChange={(e) => setBDate(e.target.value)} />
            <input type="number" className="inp !w-[6.5rem]" value={bAge} placeholder="Turning" aria-label="Age turning"
              onChange={(e) => setBAge(e.target.value)} />
            <button className="btn" onClick={() => {
              if (!bName.trim() || !bDate) return;
              up((n: any) => n.birthdays.push({ id: uid(), name: bName.trim(), date: bDate, gift: "", age: Number(bAge) || null, lit: false }));
              setBName(""); setBAge("");
            }}>Add</button>
          </div>
        </Card>

        <Card title="Trips & packing" icon={Luggage}>
          {p.trips.map((t: any) => (
            <div key={t.id} className="mb-4 last:mb-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-display font-semibold text-lg flex-1 min-w-[120px]">{t.name}
                  <span className="small font-normal"> · {fmtShort(t.date)} · {whenLabel(t.date)}</span></p>
                <input type="date" className="inp !w-[9.5rem] !py-1.5" value={t.date} aria-label={`${t.name} date`}
                  onChange={(e) => e.target.value && up((n: any) => { n.trips.find((y: any) => y.id === t.id).date = e.target.value; })} />
                <button className="opacity-50 hover:opacity-100" aria-label={`Remove trip ${t.name}`}
                  onClick={() => up((n: any) => { n.trips = n.trips.filter((y: any) => y.id !== t.id); })}>
                  <Trash2 size={15} /></button>
              </div>
              <CheckItems items={t.packing}
                onToggle={(id: string, done: boolean) => up((n: any) => {
                  const x = n.trips.find((y: any) => y.id === t.id).packing.find((y: any) => y.id === id);
                  if (x) x.done = done;
                })}
                onRemove={(id: string) => up((n: any) => {
                  const trip = n.trips.find((y: any) => y.id === t.id);
                  trip.packing = trip.packing.filter((y: any) => y.id !== id);
                })} />
              <AddRow placeholder={`Pack for ${t.name}…`} onAdd={(v: string) =>
                up((n: any) => n.trips.find((y: any) => y.id === t.id).packing.push({ id: uid(), name: v, done: false }))} />
            </div>
          ))}
          <div className="flex gap-2 mt-3 flex-wrap">
            <input className="inp flex-1 min-w-[130px]" value={tripName} placeholder="New trip…" aria-label="New trip name"
              onChange={(e) => setTripName(e.target.value)} />
            <input type="date" className="inp !w-[9.5rem]" value={tripDate} aria-label="New trip date"
              onChange={(e) => setTripDate(e.target.value)} />
            <button className="btn" onClick={() => {
              if (!tripName.trim() || !tripDate) return;
              up((n: any) => n.trips.push({ id: uid(), name: tripName.trim(), date: tripDate, packing: [] }));
              setTripName("");
            }}>Add trip</button>
          </div>
        </Card>

        <Card title="Counting down" icon={Hourglass}>
          <ul className="space-y-2">
            {[...p.countdowns].sort((a: any, b: any) => a.date.localeCompare(b.date)).map((c: any) => (
              <li key={c.id} className="flex items-baseline gap-2">
                <span className="text-sm flex-1 [overflow-wrap:anywhere]">{c.name}</span>
                {daysUntil(c.date) >= 0 ? (<>
                  <span className="font-display text-2xl font-bold text-[#79263B]">{daysUntil(c.date)}</span>
                  <span className="small">days</span>
                </>) : <span className="small italic">{whenLabel(c.date)}</span>}
                <button className="opacity-50 hover:opacity-100 flex-none" aria-label={`Remove countdown ${c.name}`}
                  onClick={() => up((n: any) => { n.countdowns = n.countdowns.filter((y: any) => y.id !== c.id); })}>
                  <X size={15} /></button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 mt-3 flex-wrap">
            <input className="inp flex-1 min-w-[110px]" value={cName} placeholder="Counting down to…" aria-label="Countdown name"
              onChange={(e) => setCName(e.target.value)} />
            <input type="date" className="inp !w-[9.5rem]" value={cDate} aria-label="Countdown date"
              onChange={(e) => setCDate(e.target.value)} />
            <button className="btn" onClick={() => {
              if (!cName.trim() || !cDate) return;
              up((n: any) => n.countdowns.push({ id: uid(), name: cName.trim(), date: cDate }));
              setCName("");
            }}>Add</button>
          </div>
        </Card>

        <Card title="This week's big three" icon={Target} velvet>
          <BigThree s={s} />
          <p className="small mt-3 italic">If only these happen, the week was a win.</p>
        </Card>

        <Card title="Wealth" icon={Wallet}>
          <p className="font-display text-4xl font-semibold">{money(p.wealth.netWorthNow, p.wealth.currency)}</p>
          <p className="small">net worth, toward {money(p.wealth.targets.netWorth, p.wealth.currency)}</p>
          <div className="h-2.5 rounded-full bg-[#B58A4533] mt-3 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#27676A] to-[#B58A45]"
              style={{ width: `${Math.min(100, p.wealth.netWorthNow / Math.max(1, p.wealth.targets.netWorth) * 100)}%` }} />
          </div>
          <p className="small mt-2">{p.wealth.jar.name}: {money(p.wealth.jar.amount, p.wealth.currency)} of {money(p.wealth.jar.goal, p.wealth.currency)}</p>
          <button className="btn mt-3" onClick={() => go("Wealth")}>Open Wealth</button>
        </Card>

        <Card title="Reading now" icon={BookOpen}>
          {reading.map((b: any) => (
            <div key={b.id} className="mb-3">
              <p className="font-display font-semibold text-lg leading-tight">{b.title}</p>
              <p className="small">{b.author} · page {b.page} of {b.pages}</p>
              <div className="h-2 rounded-full bg-[#B58A4533] mt-1.5 overflow-hidden">
                <div className="h-full bg-[#79263B]" style={{ width: `${b.page / b.pages * 100}%` }} />
              </div>
            </div>
          ))}
          {reading.length === 0 && <p className="small italic">The reading chair is empty.</p>}
          <button className="btn btn-ghost" onClick={() => go("Library")}>The Library</button>
        </Card>

        <Card title="How 2027 feels" icon={Sparkles}>
          <div className="flex flex-wrap gap-2">
            {FEELS.map((f) => (
              <button key={f} className={`chip capitalize ${p.feels.includes(f) ? "chip-on" : ""}`} aria-pressed={p.feels.includes(f)}
                onClick={() => up((n: any) => {
                  n.feels = n.feels.includes(f) ? n.feels.filter((x: string) => x !== f) : [...n.feels, f];
                })}>{f}</button>
            ))}
          </div>
        </Card>

        <Card title="A sealed letter" icon={Lock} velvet>
          {p.sealed.opened ? (
            <>
              <textarea className="inp" rows={6} value={p.sealed.text} aria-label="Sealed letter"
                placeholder="Dear me…"
                onChange={(e) => up((n: any) => { n.sealed.text = e.target.value; })} />
              <div className="flex gap-2 mt-3 flex-wrap">
                <button className="btn btn-ghost" onClick={() => setSealedMsg("Draft saved — it waits here for you.")}>
                  Save draft</button>
                <button className="btn btn-gold" onClick={() => up((n: any) => { n.sealed.opened = false; })}>
                  Seal it until 31 December 2027</button>
              </div>
              {sealedMsg && <p className="small italic mt-2" role="status">{sealedMsg}</p>}
            </>
          ) : (
            <div className="text-center py-2">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#B66E76] to-[#79263B] border-2 border-[#D9B878] flex items-center justify-center anim-glow">
                <Lotus size={36} color="#F6EFDF" />
              </div>
              <p className="font-display italic text-lg mt-3">Sealed until 31 December 2027</p>
              <div className="flex justify-center gap-2 mt-3 flex-wrap">
                <button className="btn btn-gold" onClick={() => up((n: any) => { n.sealed.opened = true; })}>Break the seal</button>
                <button className="btn btn-ghost" onClick={() => setSealedMsg("Kept sealed — it waits for 31 December 2027.")}>Keep it sealed</button>
              </div>
              {sealedMsg && <p className="small italic mt-2" role="status">{sealedMsg}</p>}
            </div>
          )}
        </Card>

        <Card title="A letter waiting" icon={Mail}>
          <p className="font-display italic text-lg leading-snug">
            {(p.letters || []).length
              ? `${(p.letters || []).length} ${(p.letters || []).length === 1 ? "letter is" : "letters are"} waiting in the sanduk${p.sealed.opened ? "" : ", and one is sealed until 31 December 2027"}.`
              : "The sanduk is waiting for its first letter."}
          </p>
          <button className="btn mt-3" onClick={() => go("Letter Jar")}>Open the Letter Jar</button>
        </Card>

        <Card title="Make a wallpaper" icon={ImageIcon}>
          <div className="relative rounded-xl overflow-hidden h-36 gold-frame">
            <img src={jewelleryUrl} alt="Antique Indian jewellery on burgundy velvet with lotuses and a brass diya"
              className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#380B1ACC] to-transparent flex items-end p-3">
              <p className="font-display italic text-[#F6EFDF] text-lg">{p.word || "Expansion"} · 2027</p>
            </div>
          </div>
          <button className="btn mt-3" onClick={s.openWallpaper}>Make a wallpaper</button>
          <p className="small mt-2">For desktop and phone, from your vision boards.</p>
        </Card>
      </div>
    </div>
  );
}

/* ---------- Calendar ---------- */
const CAL_KINDS: Record<string, { label: string; bg: string; fg: string }> = {
  schedule: { label: "Schedule", bg: "#65172B", fg: "#F6EFDF" },
  birthday: { label: "Birthdays", bg: "#B66E76", fg: "#FFF6EC" },
  trip: { label: "Trips", bg: "#27676A", fg: "#F6EFDF" },
  countdown: { label: "Countdowns", bg: "#D9B878", fg: "#3D1220" },
};
function sundayOf(key: string) { return addDays(key, -parseKey(key).getDay()); }
function shiftMonths(key: string, n: number) {
  const d = parseKey(key);
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return toKey(new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), lastDay)));
}
const fmtHour = (h: number) => h === 12 ? "12 PM" : h < 12 ? `${h} AM` : `${h - 12} PM`;

function Calendar({ s }: any) {
  const { p, up } = s;
  const CAL_TODAY = s.indiaToday;
  const [view, setView] = useState<"day" | "week" | "month" | "year">("month");
  const [cursor, setCursor] = useState<string>(s.p.date || CAL_TODAY);
  useEffect(() => { if (cursor !== s.p.date) s.up((n: any) => { n.date = cursor; }); }, [cursor]);
  const prevCalToday = useRef(CAL_TODAY);
  useEffect(() => {
    const prev = prevCalToday.current;
    if (prev !== CAL_TODAY) {
      prevCalToday.current = CAL_TODAY;
      setCursor((c) => (c === prev ? CAL_TODAY : c));
    }
  }, [CAL_TODAY]);
  const [kinds, setKinds] = useState<string[]>(Object.keys(CAL_KINDS));
  const [evTitle, setEvTitle] = useState("");
  const [evTime, setEvTime] = useState("12:00");
  const [evArea, setEvArea] = useState("Career");

  const byDate = useMemo(() => {
    const map: Record<string, any[]> = {};
    const push = (date: string, ev: any) => { (map[date] ||= []).push(ev); };
    Object.entries(p.schedule || {}).forEach(([date, items]: any) =>
      (items || []).forEach((it: any) => push(date, {
        id: `s-${it.id}`, refId: it.id, date, kind: "schedule",
        title: it.title, time: it.time, area: it.area, done: it.done,
      })));
    // Birthdays recur: show them in every year the calendar can reach.
    const thisYear = parseKey(CAL_TODAY).getFullYear();
    const cursorYear = parseKey(cursor).getFullYear();
    (p.birthdays || []).forEach((b: any) => {
      const d = parseKey(b.date);
      for (let y = Math.min(thisYear, cursorYear) - 1; y <= Math.max(thisYear, cursorYear) + 2; y++) {
        const date = toKey(new Date(y, d.getMonth(), d.getDate()));
        push(date, { id: `b-${b.id}-${y}`, date, kind: "birthday", title: `${b.name}'s birthday`, allDay: true });
      }
    });
    const tripKeys = new Set<string>();
    (p.trips || []).forEach((t: any) => {
      tripKeys.add(`${t.date}|${t.name.toLowerCase()}`);
      push(t.date, { id: `t-${t.id}`, date: t.date, kind: "trip", title: t.name, allDay: true });
    });
    (p.countdowns || []).forEach((c: any) => {
      if (!tripKeys.has(`${c.date}|${c.name.toLowerCase()}`))
        push(c.date, { id: `c-${c.id}`, date: c.date, kind: "countdown", title: c.name, allDay: true });
    });
    Object.values(map).forEach((list) =>
      list.sort((a, b) => (a.allDay ? "" : a.time).localeCompare(b.allDay ? "" : b.time)));
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.schedule, p.birthdays, p.trips, p.countdowns, parseKey(cursor).getFullYear()]);

  const eventsOn = (date: string) => (byDate[date] || []).filter((e) => kinds.includes(e.kind));
  const openDay = (date: string) => { setCursor(date); setView("day"); };
  const step = (dir: number) => setCursor((c) =>
    view === "day" ? addDays(c, dir)
    : view === "week" ? addDays(c, dir * 7)
    : view === "month" ? shiftMonths(c, dir)
    : shiftMonths(c, dir * 12));
  const goToday = () => { setCursor(CAL_TODAY); up((n: any) => { n.date = CAL_TODAY; }); };

  const cur = parseKey(cursor);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(sundayOf(cursor), i));
  const title = view === "year" ? String(cur.getFullYear())
    : view === "month" ? cur.toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : view === "week" ? `${fmtShort(weekDays[0])} – ${fmtShort(weekDays[6])} ${parseKey(weekDays[6]).getFullYear()}`
    : fmtDay(cursor);

  const pill = (e: any, cls = "") => (
    <span key={e.id} title={e.title}
      className={`block truncate rounded-md px-1.5 py-[2px] text-[.6rem] sm:text-[.68rem] font-bold leading-tight ${e.done ? "opacity-45 line-through" : ""} ${cls}`}
      style={{ background: CAL_KINDS[e.kind].bg, color: CAL_KINDS[e.kind].fg }}>
      {e.time ? `${e.time} ` : ""}{e.title}
    </span>
  );
  const dateBadge = (date: string, big = false) => (
    <span className={`inline-flex items-center justify-center rounded-full font-display font-bold flex-none
      ${big ? "w-11 h-11 text-2xl" : "w-8 h-8 text-lg"}
      ${date === CAL_TODAY ? "bg-[#65172B] text-[#F6EFDF] ring-2 ring-[#D9B878]"
        : date === cursor ? "bg-[#D9B878] text-[#3D1220]" : ""}`}>
      {parseKey(date).getDate()}
    </span>
  );

  const H0 = 6, H1 = 22, ROW = 48;
  const timeline = (days: string[]) => (
    <div className="overflow-x-auto no-scrollbar">
      <div style={{ minWidth: days.length > 1 ? 720 : 320 }}>
        <div className="grid" style={{ gridTemplateColumns: `52px repeat(${days.length}, 1fr)` }}>
          <span />
          {days.map((d) => (
            <button key={d} onClick={() => openDay(d)} aria-label={fmtDay(d)}
              className="flex flex-col items-center gap-0.5 py-2 border-l border-[#B58A4533]">
              <span className={`text-[.65rem] uppercase tracking-[.18em] ${d === CAL_TODAY ? "text-[#79263B] font-bold" : "opacity-60"}`}>
                {parseKey(d).toLocaleDateString("en-GB", { weekday: "short" })}
              </span>
              {dateBadge(d, days.length === 1)}
            </button>
          ))}
          <span className="text-[.6rem] uppercase tracking-wider opacity-50 text-right pr-2 pt-1">All day</span>
          {days.map((d) => (
            <div key={d} className="border-l border-t border-[#B58A4533] p-1 space-y-1 min-h-[30px]">
              {eventsOn(d).filter((e) => e.allDay).map((e) => pill(e))}
            </div>
          ))}
        </div>
        <div className="grid border-t border-[#B58A4555]" style={{ gridTemplateColumns: `52px repeat(${days.length}, 1fr)` }}>
          <div>
            {Array.from({ length: H1 - H0 + 1 }).map((_, i) => (
              <div key={i} className="text-right pr-2 text-[.65rem] opacity-60 -translate-y-2" style={{ height: ROW }}>
                {fmtHour(H0 + i)}
              </div>
            ))}
          </div>
          {days.map((d) => {
            const nowIst = indiaParts();
            const nowTop = (nowIst.hour + nowIst.minute / 60 - H0) * ROW;
            return (
              <div key={d} className="relative border-l border-[#B58A4533]"
                style={{
                  height: (H1 - H0 + 1) * ROW,
                  backgroundImage: "linear-gradient(to bottom, transparent 47px, #B58A4530 48px)",
                  backgroundSize: `100% ${ROW}px`,
                }}>
                {d === CAL_TODAY && nowTop > 0 && nowTop < (H1 - H0 + 1) * ROW && (
                  <div className="absolute left-0 right-0 z-10 pointer-events-none" style={{ top: nowTop }} aria-hidden>
                    <span className="absolute -left-1 -top-[5px] w-2.5 h-2.5 rounded-full bg-[#C94F73] ring-2 ring-[#D9B878]" />
                    <span className="block h-[2px] bg-[#C94F73]" />
                  </div>
                )}
                {(() => {
                  // Overlapping blocks sit side by side instead of
                  // covering each other (each block counts as an hour).
                  const laid = eventsOn(d).filter((e) => !e.allDay).map((e) => {
                    const [hh, mm] = (e.time || "12:00").split(":").map(Number);
                    return { ...e, start: hh + mm / 60, col: 0, cols: 1 };
                  });
                  let cluster: any[] = [];
                  let clusterEnd = -Infinity;
                  const closeCluster = () => {
                    const cols = Math.max(1, ...cluster.map((x) => x.col + 1));
                    cluster.forEach((x) => { x.cols = cols; });
                    cluster = []; clusterEnd = -Infinity;
                  };
                  laid.forEach((e) => {
                    if (e.start >= clusterEnd) closeCluster();
                    const taken = new Set(cluster.filter((x) => x.start + 1 > e.start).map((x) => x.col));
                    while (taken.has(e.col)) e.col += 1;
                    cluster.push(e);
                    clusterEnd = Math.max(clusterEnd, e.start + 1);
                  });
                  closeCluster();
                  return laid;
                })().map((e) => {
                  const top = Math.max(0, Math.min((H1 - H0) * ROW, (e.start - H0) * ROW));
                  return (
                    <button key={e.id} title={`${e.time} ${e.title}${e.done ? " (done)" : ""} — tap to ${e.done ? "reopen" : "mark done"}`}
                      onClick={() => up((n: any) => {
                        const x = (n.schedule[d] || []).find((y: any) => y.id === e.refId);
                        if (x) x.done = !x.done;
                      })}
                      className="absolute rounded-lg px-2 py-1 text-left shadow-sm overflow-hidden"
                      style={{
                        top, minHeight: 42,
                        left: `calc(${(e.col / e.cols) * 100}% + 4px)`,
                        width: `calc(${100 / e.cols}% - 8px)`,
                        background: CAL_KINDS[e.kind].bg, color: CAL_KINDS[e.kind].fg,
                        borderLeft: "3px solid #D9B878", opacity: e.done ? 0.5 : 1,
                      }}>
                      <span className={`block text-[.72rem] font-bold leading-tight [overflow-wrap:anywhere] ${e.done ? "line-through" : ""}`}>
                        {e.title}</span>
                      <span className="block text-[.62rem] opacity-85">{e.time}{e.area ? ` · ${e.area}` : ""}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const monthCells = (year: number, month: number) => {
    const first = toKey(new Date(year, month, 1));
    const start = sundayOf(first);
    const offset = Math.round((parseKey(first).getTime() - parseKey(start).getTime()) / 86400000);
    const dim = new Date(year, month + 1, 0).getDate();
    const count = Math.ceil((offset + dim) / 7) * 7;
    return Array.from({ length: count }, (_, i) => addDays(start, i));
  };

  const upcoming = Object.values(byDate).flat()
    .filter((e) => e.date >= (cursor < CAL_TODAY ? CAL_TODAY : cursor) && kinds.includes(e.kind))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""))
    .slice(0, 6);

  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Calendar</h1>
      <p className="italic mt-2 max-w-2xl text-[.95rem] leading-relaxed">
        Your year at a glance, your day in detail — schedule, birthdays, trips and countdowns, all in one royal ledger.
      </p>

      <div className="parchment gold-frame rounded-[20px] mt-6 p-4 sm:p-5 anim-fadeUp">
        <div className="flex items-center gap-2 flex-wrap">
          <button className="btn" onClick={goToday}>Today</button>
          <button className="btn btn-ghost !px-2.5" aria-label="Previous" onClick={() => step(-1)}><ChevronLeft size={16} /></button>
          <button className="btn btn-ghost !px-2.5" aria-label="Next" onClick={() => step(1)}><ChevronRight size={16} /></button>
          <p className="font-display text-[clamp(1.35rem,4vw,2rem)] font-semibold leading-none flex-1 min-w-[150px]">{title}</p>
          <div className="clay-tray clay-tray-light flex p-1.5 gap-1" role="tablist" aria-label="Calendar view">
            {(["day", "week", "month", "year"] as const).map((v) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
                className={`clay-seg px-3.5 sm:px-4 py-1.5 text-sm font-bold capitalize ${view === v
                  ? "clay-seg-on" : ""}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2 mt-4 flex-wrap">
          {Object.entries(CAL_KINDS).map(([kind, k]) => {
            const on = kinds.includes(kind);
            return (
              <button key={kind} aria-pressed={on}
                className={`chip ${on ? "" : "opacity-45"}`}
                onClick={() => setKinds(on ? kinds.filter((x) => x !== kind) : [...kinds, kind])}>
                <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: k.bg }} />
                {k.label}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 mt-4 flex-wrap">
          <input type="date" className="inp !w-[9.5rem]" value={cursor} aria-label="Event date"
            onChange={(e) => e.target.value && setCursor(e.target.value)} />
          <input type="time" className="inp !w-[7.5rem]" value={evTime} aria-label="Event time"
            onChange={(e) => setEvTime(e.target.value)} />
          <input className="inp flex-1 min-w-[150px]" value={evTitle} placeholder="Add to this day…"
            aria-label="Event name" onChange={(e) => setEvTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && evTitle.trim() && document.getElementById("cal-add")?.click()} />
          <select className="inp !w-[130px]" value={evArea} aria-label="Event area" onChange={(e) => setEvArea(e.target.value)}>
            {AREAS.map((a) => <option key={a}>{a}</option>)}
          </select>
          <button id="cal-add" className="btn" onClick={() => {
            if (!evTitle.trim()) return;
            if (!kinds.includes("schedule")) setKinds([...kinds, "schedule"]);
            up((n: any) => { (n.schedule[cursor] ||= []).push({ id: uid(), time: evTime, title: evTitle.trim(), area: evArea, done: false }); });
            setEvTitle("");
          }}><Plus size={15} />Add event</button>
        </div>
      </div>

      <div key={view} className="parchment gold-frame rounded-[20px] mt-5 p-3 sm:p-5 anim-calIn relative overflow-hidden">
        <Lotus size={70} className="absolute -top-2 right-3 opacity-25 anim-sway pointer-events-none" />
        {view === "year" && (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-7 relative">
            {Array.from({ length: 12 }).map((_, m) => (
              <div key={m}>
                <button className="font-display text-2xl font-semibold hover:text-[#79263B]"
                  onClick={() => { setCursor(toKey(new Date(cur.getFullYear(), m, 1))); setView("month"); }}>
                  {new Date(cur.getFullYear(), m, 1).toLocaleDateString("en-GB", { month: "long" })}
                </button>
                <div className="grid grid-cols-7 gap-[2px] mt-1.5">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <span key={i} className="text-center text-[.6rem] uppercase opacity-50">{d}</span>
                  ))}
                  {monthCells(cur.getFullYear(), m).map((d) => {
                    const inMonth = parseKey(d).getMonth() === m;
                    const has = eventsOn(d).length > 0;
                    return (
                      <button key={d} onClick={() => openDay(d)} aria-label={fmtDay(d)}
                        className={`relative aspect-square rounded-full text-[.72rem] font-display font-semibold flex items-center justify-center
                          ${inMonth ? "" : "opacity-30"}
                          ${d === CAL_TODAY ? "bg-[#65172B] text-[#F6EFDF] ring-2 ring-[#D9B878]"
                            : d === cursor ? "bg-[#D9B878] text-[#3D1220]" : "hover:bg-[#B58A4533]"}`}>
                        {parseKey(d).getDate()}
                        {has && d !== CAL_TODAY && (
                          <span className="absolute bottom-[2px] w-1 h-1 rounded-full bg-[#C94F73]" aria-hidden />)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {view === "month" && (
          <div className="relative">
            <div className="grid grid-cols-7">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <span key={d} className="text-center text-[.65rem] uppercase tracking-[.18em] opacity-60 pb-2">{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 border-t border-l border-[#B58A4540] rounded-xl overflow-hidden">
              {monthCells(cur.getFullYear(), cur.getMonth()).map((d, ci) => {
                const inMonth = parseKey(d).getMonth() === cur.getMonth();
                const evs = eventsOn(d);
                return (
                  <button key={d} onClick={() => openDay(d)} aria-label={`${fmtDay(d)} — ${evs.length} events`}
                    style={{ ["--d" as any]: `${Math.min(ci * 16, 640)}ms` }}
                    className={`cell-pop text-left align-top border-b border-r border-[#B58A4540] p-1 sm:p-1.5 min-h-[78px] sm:min-h-[112px] transition hover:bg-[#B58A4518]
                      ${inMonth ? "" : "opacity-40 bg-[#B58A450d]"} ${d === cursor ? "bg-[#D9B87826]" : ""}`}>
                    <span className="flex justify-center sm:justify-start">{dateBadge(d)}</span>
                    <span className="block space-y-1 mt-1">
                      {evs.slice(0, 3).map((e) => pill(e))}
                      {evs.length > 3 && <span className="block text-[.62rem] font-bold opacity-60 px-1">+{evs.length - 3} more</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === "week" && <div className="relative">{timeline(weekDays)}</div>}

        {view === "day" && (
          <div className="grid gap-5 lg:grid-cols-[1fr_300px] items-start relative">
            <div className="min-w-0">{timeline([cursor])}</div>
            <div className="velvet gold-frame rounded-[18px] p-5">
              <h3 className="font-display text-2xl font-semibold leading-tight">{fmtDay(cursor)}</h3>
              <div className="space-y-2 mt-3">
                {eventsOn(cursor).map((e) => (
                  <div key={e.id} className="flex items-start gap-2.5">
                    {e.kind === "schedule" ? (
                      <input type="checkbox" checked={!!e.done} aria-label={`${e.title} done`} className="mt-0.5"
                        onChange={(ev) => up((n: any) => {
                          const x = (n.schedule[cursor] || []).find((y: any) => y.id === e.refId);
                          if (x) x.done = ev.target.checked;
                        })} />
                    ) : (
                      <span className="w-3 h-3 rounded-full flex-none mt-1" style={{ background: CAL_KINDS[e.kind].bg }} />
                    )}
                    <span className={`text-sm flex-1 [overflow-wrap:anywhere] ${e.done ? "line-through opacity-55" : ""}`}>
                      {e.title}
                      <span className="block text-[.68rem] uppercase tracking-wider opacity-70">
                        {e.allDay ? CAL_KINDS[e.kind].label.replace(/s$/, "") : `${e.time} · ${e.area}`}
                      </span>
                    </span>
                    {e.kind === "schedule" && (
                      <button className="opacity-60 hover:opacity-100 flex-none" aria-label={`Remove ${e.title}`}
                        onClick={() => up((n: any) => {
                          n.schedule[cursor] = (n.schedule[cursor] || []).filter((y: any) => y.id !== e.refId);
                        })}><X size={15} /></button>
                    )}
                  </div>
                ))}
                {eventsOn(cursor).length === 0 && <p className="small italic">A blank page of a day.</p>}
              </div>
              <button className="btn btn-gold w-full mt-4" onClick={() => {
                up((n: any) => { n.date = cursor; }); s.go("Today");
              }}>Open in Today</button>
            </div>
          </div>
        )}
      </div>

      <Card title="Coming up" icon={Hourglass} className="mt-5">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((e) => (
            <li key={e.id}>
              <button className="w-full text-left flex items-center gap-3 rounded-xl border border-[#B58A4555] px-3 py-2.5 hover:border-[#B58A45] transition"
                onClick={() => openDay(e.date)}>
                <span className="text-center flex-none w-11">
                  <span className="block font-display text-2xl font-bold leading-none">{parseKey(e.date).getDate()}</span>
                  <span className="block text-[.6rem] uppercase tracking-widest opacity-60">
                    {parseKey(e.date).toLocaleDateString("en-GB", { month: "short" })}</span>
                </span>
                <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: CAL_KINDS[e.kind].bg }} />
                <span className="text-sm flex-1 min-w-0">
                  <span className="block truncate font-bold">{e.title}</span>
                  <span className="small">{e.allDay ? fmtShort(e.date) : `${fmtShort(e.date)} · ${e.time}`}</span>
                </span>
              </button>
            </li>
          ))}
          {upcoming.length === 0 && <li className="small italic">Nothing on the horizon from here.</li>}
        </ul>
      </Card>
    </div>
  );
}

/* ---------- Vision ---------- */
function Vision({ s }: any) {
  const { p, up } = s;
  const board = p.vision.board;
  const affirmation = p.vision.affirmations?.[board] || AFFIRMATIONS[board];
  const [editingBoard, setEditingBoard] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const lastTap = useRef(0);
  const startEdit = () => { setDraft(affirmation); setEditingBoard(board); };
  const tapWords = () => {
    const now = Date.now();
    if (now - lastTap.current < 400) startEdit();
    lastTap.current = now;
  };
  const saveWords = () => {
    up((n: any) => {
      n.vision.affirmations = { ...(n.vision.affirmations || {}) };
      if (draft.trim()) n.vision.affirmations[board] = draft.trim();
      else delete n.vision.affirmations[board];
    });
    setEditingBoard(null);
  };
  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Vision boards</h1>
      <p className="italic mt-2 max-w-2xl text-[.95rem] leading-relaxed">
        One board for every part of your life. Tap a frame to add a picture, and double-tap the words at the top of a board to change them.
      </p>
      <div className="flex gap-2 mt-5 overflow-x-auto no-scrollbar pb-1">
        {AREAS.map((a) => (
          <button key={a} className={`chip ${board === a ? "chip-on" : ""}`}
            onClick={() => up((n: any) => { n.vision.board = a; })}>{a}</button>
        ))}
      </div>
      <div className="velvet gold-frame rounded-[22px] mt-4 p-5 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 jali opacity-60" aria-hidden />
        <div className="relative">
          {editingBoard === board ? (
            <div className="max-w-xl mx-auto">
              <input className="inp font-display italic !text-2xl text-center" value={draft} autoFocus
                aria-label={`Words for the ${board} board`} placeholder="Your words for this board…"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") saveWords(); if (e.key === "Escape") setEditingBoard(null); }} />
              <div className="flex justify-center gap-2 mt-3 flex-wrap">
                <button className="btn btn-gold" onClick={saveWords}><Check size={15} />Save these words</button>
                <button className="btn btn-ghost" onClick={() => setEditingBoard(null)}>Cancel</button>
                {p.vision.affirmations?.[board] && (
                  <button className="btn btn-ghost" onClick={() => { setDraft(AFFIRMATIONS[board]); }}>Original words</button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="font-display italic text-center text-[clamp(1.5rem,4vw,2.4rem)] text-[#F1E4CC] cursor-pointer select-none [overflow-wrap:anywhere]"
                title="Double-tap to change these words" onClick={tapWords} onDoubleClick={startEdit}>
                “{affirmation}”</p>
              <button className="btn btn-ghost !py-1.5 !px-3.5 !text-[.75rem] mt-1" onClick={startEdit}>
                <PenLine size={13} />Edit these words</button>
            </div>
          )}
          <Divider />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-4">
            {p.vision.frames[board].map((key: string | null, i: number) => {
              const url = key ? s.imgUrls[key] : "";
              return (
                <div key={i} className="relative vision-drop"
                  style={{ ["--d" as any]: `${i * 120}ms`, ["--tilt" as any]: `${i % 3 === 0 ? -1.4 : i % 3 === 1 ? 1.1 : -0.5}deg` }}>
                  <button className="arch gold-frame relative block w-full overflow-hidden aspect-[3/4] bg-[#380B1A] group"
                    aria-label={`Frame ${i + 1} for ${board} — tap to add a picture`}
                    onClick={() => s.pickFrame(board, i)}>
                    <img src={url || FRAME_ART[i % 3]} alt={url ? `${board} vision picture ${i + 1}` : ""}
                      className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${i === 0 ? "anim-kenburns" : ""} ${url ? "" : "opacity-45"}`} />
                    {!url && (
                      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#F6EFDF] p-3 text-center">
                        <Plus size={22} className="text-[#D9B878]" />
                        <span className="font-display italic">Tap to add a picture</span>
                      </span>
                    )}
                  </button>
                  {(key || i >= 6) && (
                    <button className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#4A1022] border border-[#B58A45] text-[#F6EFDF] flex items-center justify-center"
                      aria-label={`Remove picture ${i + 1}`}
                      onClick={() => up((n: any) => {
                        // Frames added from the gallery leave the board
                        // entirely; the first six stay as empty frames.
                        if (i >= 6) n.vision.frames[board].splice(i, 1);
                        else n.vision.frames[board][i] = null;
                      })}><X size={15} /></button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex justify-center gap-2 mt-7 flex-wrap">
            <button className="btn btn-gold" onClick={() => s.pickBoardPhotos(board)}>
              <Camera size={15} />Add more photos from gallery</button>
            <button className="btn btn-ghost" onClick={s.openWallpaper}><ImageIcon size={15} />Make a wallpaper</button>
          </div>
        </div>
      </div>
      {s.uploadError && <p className="mt-3 text-sm text-[#79263B] font-bold">{s.uploadError}</p>}
      {s.uploading && <p className="mt-3 small italic">Placing your picture in its frame…</p>}
    </div>
  );
}

/* ---------- Goals ---------- */
function Goals({ s }: any) {
  const { p, up } = s;
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState(""); const [area, setArea] = useState("Career");
  const [target, setTarget] = useState("10"); const [unit, setUnit] = useState("");
  const shown = p.goals.filter((g: any) => filter === "All" || g.area === filter);
  const avg = p.goals.length
    ? Math.round(p.goals.reduce((a: number, g: any) => a + Math.min(1, g.current / Math.max(1, g.target)), 0) / p.goals.length * 100) : 0;
  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">My 2027 goals</h1>
      <p className="italic mt-2 max-w-2xl text-[.95rem] leading-relaxed">
        Few goals, deep roots. Each one has a reason, a number if it can be measured, and four quarterly milestones.
      </p>
      <div className="grid gap-5 mt-6 lg:grid-cols-[1fr_360px] items-start">
        <div className="space-y-5 min-w-0">
          <Card title="Add a goal" icon={Plus}>
            <div className="grid gap-2 sm:grid-cols-[1fr_150px_90px_90px_auto]">
              <input className="inp" value={title} placeholder="A goal worth rooting…" aria-label="Goal title"
                onChange={(e) => setTitle(e.target.value)} />
              <select className="inp" value={area} aria-label="Goal area" onChange={(e) => setArea(e.target.value)}>
                {AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
              <input className="inp" type="number" value={target} aria-label="Goal target" onChange={(e) => setTarget(e.target.value)} />
              <input className="inp" value={unit} placeholder="unit" aria-label="Goal unit" onChange={(e) => setUnit(e.target.value)} />
              <button className="btn" onClick={() => {
                if (!title.trim()) return;
                up((n: any) => n.goals.push({
                  id: uid(), area, title: title.trim(), why: "", current: 0,
                  target: Math.max(1, Number(target) || 1), unit,
                  milestones: ["", "", "", ""].map((label) => ({ label, done: false })),
                }));
                setTitle(""); setUnit("");
              }}>Add a goal</button>
            </div>
            <p className="small mt-3">{p.goals.length} goals · {avg}% of the way there, on average ·
              {" "}{p.goals.reduce((a: number, g: any) => a + g.milestones.filter((m: any) => m.done).length, 0)} milestones met</p>
          </Card>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {["All", ...AREAS].map((a) => (
              <button key={a} className={`chip ${filter === a ? "chip-on" : ""}`} onClick={() => setFilter(a)}>{a}</button>
            ))}
          </div>
          {shown.map((g: any) => {
            const pct = Math.min(100, g.current / Math.max(1, g.target) * 100);
            const isEd = editing === g.id;
            return (
              <Card key={g.id} title={g.title} icon={Target}>
                <p className="small uppercase tracking-widest">{g.area}</p>
                {isEd ? (
                  <div className="grid gap-2 mt-2">
                    <input className="inp" value={g.title} aria-label="Edit title"
                      onChange={(e) => up((n: any) => { n.goals.find((x: any) => x.id === g.id).title = e.target.value; })} />
                    <input className="inp" value={g.why} placeholder="Why this, why now?" aria-label="Edit why"
                      onChange={(e) => up((n: any) => { n.goals.find((x: any) => x.id === g.id).why = e.target.value; })} />
                    <div className="grid grid-cols-3 gap-2">
                      <input className="inp" type="number" value={g.current} aria-label="Current"
                        onChange={(e) => up((n: any) => { n.goals.find((x: any) => x.id === g.id).current = Number(e.target.value); })} />
                      <input className="inp" type="number" value={g.target} aria-label="Target"
                        onChange={(e) => up((n: any) => { n.goals.find((x: any) => x.id === g.id).target = Number(e.target.value); })} />
                      <input className="inp" value={g.unit} placeholder="unit" aria-label="Unit"
                        onChange={(e) => up((n: any) => { n.goals.find((x: any) => x.id === g.id).unit = e.target.value; })} />
                    </div>
                    {g.milestones.map((m: any, i: number) => (
                      <input key={i} className="inp" value={m.label} placeholder={`Q${i + 1} milestone`} aria-label={`Milestone ${i + 1}`}
                        onChange={(e) => up((n: any) => { n.goals.find((x: any) => x.id === g.id).milestones[i].label = e.target.value; })} />
                    ))}
                    <div className="flex gap-2">
                      <button className="btn" onClick={() => setEditing(null)}>Done</button>
                      <button className="btn btn-ghost" onClick={() => {
                        up((n: any) => { n.goals = n.goals.filter((x: any) => x.id !== g.id); }); setEditing(null);
                      }}><Trash2 size={14} />Remove goal</button>
                    </div>
                  </div>
                ) : (
                  <>
                    {g.why && <p className="italic text-sm mt-1 [overflow-wrap:anywhere]">{g.why}</p>}
                    <div className="flex items-center gap-3 mt-3 flex-wrap">
                      <span className="font-display text-3xl font-semibold">
                        {g.current.toLocaleString()} <span className="text-lg opacity-60">of {g.target.toLocaleString()} {g.unit}</span>
                      </span>
                      <span className="chip">{Math.round(pct)}%</span>
                      <span className="flex-1" />
                      <button className="btn btn-ghost" aria-label={`Decrease ${g.title}`}
                        onClick={() => up((n: any) => { const x = n.goals.find((y: any) => y.id === g.id); x.current = Math.max(0, x.current - 1); })}><Minus size={14} /></button>
                      <button className="btn" aria-label={`Increase ${g.title}`}
                        onClick={() => up((n: any) => { n.goals.find((y: any) => y.id === g.id).current += 1; })}><Plus size={14} />One more</button>
                      <button className="btn btn-ghost" onClick={() => setEditing(g.id)}>Edit</button>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#B58A4533] mt-3 overflow-hidden">
                      <div className="bar-slide h-full bg-gradient-to-r from-[#79263B] to-[#B58A45]" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="grid sm:grid-cols-4 gap-2 mt-4">
                      {g.milestones.map((m: any, i: number) => (
                        <label key={i} className={`clay-tile border p-2.5 text-xs flex gap-2 cursor-pointer ${m.done ? "bg-[#EAD9B8]" : "bg-[#FFF9EC]"}`}>
                          <input type="checkbox" checked={m.done}
                            onChange={(e) => {
                              if (e.target.checked) s.celebrate?.(`Milestone met — ${m.label}`);
                              up((n: any) => { n.goals.find((x: any) => x.id === g.id).milestones[i].done = e.target.checked; });
                            }} />
                          <span><strong>Q{i + 1}</strong><br /><span className="[overflow-wrap:anywhere]">{m.label || "Not set yet"}</span></span>
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </Card>
            );
          })}
          {shown.length === 0 && <p className="small italic">No goals here yet.</p>}
        </div>
        <div className="space-y-5">
          <Card title="Life balance wheel" icon={Gem}>
            <Wheel ratings={p.ratings} />
            <div className="space-y-2 mt-2">
              {AREAS.map((a) => (
                <div key={a} className="flex items-center gap-3">
                  <span className="text-xs w-24 flex-none">{a}</span>
                  <input type="range" min={1} max={10} value={p.ratings[a]} aria-label={`${a} rating`}
                    onChange={(e) => up((n: any) => { n.ratings[a] = Number(e.target.value); })} />
                  <span className="font-display font-bold w-5 text-right">{p.ratings[a]}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card title="How fulfilled do you feel today?" icon={Heart} velvet>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 10 }).map((_, i) => (
                <button key={i} aria-label={`Fulfilled ${i + 1} of 10`}
                  className={`w-9 h-9 rounded-full border font-display font-bold ${p.fulfilled === i + 1 ? "bg-[#D9B878] text-[#3D1220] border-[#D9B878]" : "border-[#D9B87866]"}`}
                  onClick={() => up((n: any) => { n.fulfilled = i + 1; })}>{i + 1}</button>
              ))}
            </div>
            <p className="small mt-3 italic">{p.fulfilled} of 10 — noted, without judgement.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------- Habits ---------- */
function Habits({ s }: any) {
  const { p, up } = s;
  const [name, setName] = useState(""); const [area, setArea] = useState("Health");
  const indiaToday = s.indiaToday;
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(indiaToday, i - 6));
  const heat = Array.from({ length: 182 }, (_, i) => addDays(indiaToday, i - 181));
  const streak = (h: any) => {
    let n = 0; let d = indiaToday;
    if (!h.days[d]) d = addDays(d, -1);
    while (h.days[d]) { n++; d = addDays(d, -1); }
    return n;
  };
  const indiaYear = parseKey(indiaToday).getFullYear();
  const weekNow = Math.min(52, Math.floor((parseKey(indiaToday).getTime() - parseKey(`${indiaYear}-01-01`).getTime()) / (7 * 86400000)) + 1);
  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Habits</h1>
      <p className="italic mt-2 text-[.95rem]">Small things, done often. Tap a square to mark a day.</p>
      <div className="grid gap-5 mt-6 lg:grid-cols-2 items-start">
        <Card title="Last 7 days" icon={Flower2} className="lg:col-span-2">
          <div className="overflow-x-auto no-scrollbar">
            <div className="min-w-[560px]">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="flex-1" />
                {last7.map((d) => (
                  <span key={d} className="w-9 text-center text-[.65rem] uppercase tracking-wide opacity-70">
                    {parseKey(d).toLocaleDateString("en-GB", { weekday: "narrow" })} {parseKey(d).getDate()}
                  </span>
                ))}
              </div>
              {p.habits.map((h: any) => (
                <div key={h.id} className="flex items-center gap-1.5 py-1">
                  <span className="text-sm flex-1 truncate">{h.name}
                    <span className="small"> · {streak(h)} day streak</span></span>
                  {last7.map((d) => (
                    <button key={d} aria-label={`${h.name} on ${fmtShort(d)}`}
                      className={`clay-tile w-9 h-9 border flex-none ${h.days[d] ? "bg-[#65172B] text-[#F6EFDF]" : "bg-[#FFF9EC]"}`}
                      onClick={() => up((n: any) => {
                        const x = n.habits.find((y: any) => y.id === h.id);
                        if (x.days[d]) delete x.days[d]; else x.days[d] = true;
                      })}>{h.days[d] ? <Lotus size={18} color="#F1E4CC" className="mx-auto" /> : null}</button>
                  ))}
                </div>
              ))}
              {p.habits.length === 0 && <p className="small italic">No habits yet.</p>}
            </div>
          </div>
        </Card>

        <Card title="Habit library" icon={BookOpen}>
          <p className="small mb-3">Tap to add</p>
          <div className="flex flex-wrap gap-2">
            {HABIT_LIBRARY.map(([n, a]) => {
              const has = p.habits.some((h: any) => h.name === n);
              return (
                <button key={n} className={`chip ${has ? "chip-on" : ""}`} aria-pressed={has}
                  onClick={() => up((x: any) => {
                    if (has) x.habits = x.habits.filter((h: any) => h.name !== n);
                    else x.habits.push({ id: uid(), name: n, area: a, days: {} });
                  })}>{has ? <Check size={13} /> : <Plus size={13} />}{n}</button>
              );
            })}
          </div>
        </Card>

        <Card title="Your habits" icon={Sparkles}>
          <ul className="space-y-2">
            {p.habits.map((h: any) => {
              const last7Count = last7.filter((d) => h.days[d]).length;
              const momentum = last7Count >= 5 ? "In full bloom" : last7Count >= 3 ? "Gathering momentum" : last7Count >= 1 ? "Sprouting" : "Resting";
              return (
              <li key={h.id} className="flex items-center gap-2 text-sm">
                <Lotus size={20} />
                <span className="flex-1 [overflow-wrap:anywhere]">{h.name}
                  <span className="small italic block">{momentum} · {last7Count} of the last 7 days</span></span>
                <span className="small">{h.area} · {Object.keys(h.days).length} days</span>
                <button className="opacity-50 hover:opacity-100" aria-label={`Remove ${h.name}`}
                  onClick={() => up((n: any) => { n.habits = n.habits.filter((x: any) => x.id !== h.id); })}>
                  <Trash2 size={15} /></button>
              </li>
              );
            })}
          </ul>
          <div className="flex gap-2 mt-4 flex-wrap">
            <input className="inp flex-1 min-w-[150px]" value={name} placeholder="A small thing, done often…"
              aria-label="New habit name" onChange={(e) => setName(e.target.value)} />
            <select className="inp !w-[140px]" value={area} aria-label="Habit area" onChange={(e) => setArea(e.target.value)}>
              {AREAS.map((a) => <option key={a}>{a}</option>)}
            </select>
            <button className="btn" onClick={() => {
              if (!name.trim()) return;
              up((n: any) => n.habits.push({ id: uid(), name: name.trim(), area, days: {} }));
              setName("");
            }}>Add habit</button>
          </div>
        </Card>

        <Card title="Consistency, last 26 weeks" icon={Flame} className="lg:col-span-2">
          <div className="flex flex-wrap gap-[3px]">
            {heat.map((d, hi) => {
              const count = p.habits.filter((h: any) => h.days[d]).length;
              const frac = p.habits.length ? count / p.habits.length : 0;
              return <span key={d} title={`${fmtShort(d)} — ${count} habits`}
                className="cell-pop w-3.5 h-3.5 rounded-[3px] border border-[#B58A4540]"
                style={{ background: frac ? `rgba(121,38,59,${0.25 + frac * 0.75})` : "transparent", ["--d" as any]: `${Math.min(hi * 5, 900)}ms` }} />;
            })}
          </div>
          <p className="small mt-3">Deeper burgundy, fuller days. One square per day, twenty-six weeks of them.</p>
        </Card>

        <Card title={`${indiaYear} in weeks`} icon={CalendarDays} className="lg:col-span-2" velvet>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 52 }).map((_, i) => (
              <span key={i} title={`Week ${i + 1}`} style={{ ["--d" as any]: `${i * 22}ms` }}
                className={`cell-pop w-4 h-4 rounded-full border ${i + 1 < weekNow ? "bg-[#D9B878] border-[#D9B878]" : i + 1 === weekNow ? "bg-[#C94F73] border-[#F1E4CC] anim-glow" : "border-[#D9B87855]"}`} />
            ))}
          </div>
          <p className="small mt-3">Week {weekNow} of 52 — the rose is this week, still unwritten.</p>
        </Card>
      </div>
    </div>
  );
}

/* ---------- Week ---------- */
function mondayOf(key: string) {
  const dt = parseKey(key);
  const dow = (dt.getDay() + 6) % 7;
  return addDays(key, -dow);
}
function Week({ s }: any) {
  const { p, up, go } = s;
  const [planDay, setPlanDay] = useState("");
  const [planTime, setPlanTime] = useState("12:00");
  const [planTitle, setPlanTitle] = useState("");
  const monday = mondayOf(p.date);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  // A day picked in another week must not receive this week's item.
  const effectivePlanDay = days.includes(planDay) ? planDay : days[0];
  const monthDate = parseKey(p.date);
  const first = toKey(new Date(monthDate.getFullYear(), monthDate.getMonth(), 1));
  const calStart = mondayOf(first);
  const cal = Array.from({ length: 42 }, (_, i) => addDays(calStart, i));
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">This week</h1>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => up((n: any) => { n.date = addDays(n.date, -7); })}>
            <ChevronLeft size={15} />Previous</button>
          <button className="btn" onClick={() => up((n: any) => { n.date = s.indiaToday; })}>This week</button>
          <button className="btn btn-ghost" onClick={() => up((n: any) => { n.date = addDays(n.date, 7); })}>
            Next<ChevronRight size={15} /></button>
        </div>
      </div>
      <p className="italic mt-2">{fmtShort(monday)} — {fmtDay(days[6])}</p>
      <div className="grid gap-5 mt-6 lg:grid-cols-2 items-start">
        <Card title="The big three" icon={Target} velvet>
          <p className="small italic mb-3">If only these happen, the week was a win.</p>
          <BigThree s={s} />
        </Card>
        <Card title="Sunday review" icon={Feather}>
          {([["wins", "Wins"], ["lesson", "Lesson"], ["hand", "Hand over"]] as const).map(([key, label]) => (
            <div key={key} className="mb-3">
              <label className="small">{label}</label>
              <textarea className="inp mt-1" rows={2} value={p.review[key]} aria-label={`Sunday review ${label}`}
                onChange={(e) => up((n: any) => { n.review[key] = e.target.value; })} />
            </div>
          ))}
          <label className="small">Score — {p.review.score} of 10</label>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {Array.from({ length: 10 }).map((_, i) => (
              <button key={i} aria-label={`Week score ${i + 1}`}
                className={`w-8 h-8 rounded-full border font-display font-bold text-sm ${p.review.score === i + 1 ? "bg-[#65172B] text-[#F6EFDF] border-[#B58A45]" : "border-[#B58A4566]"}`}
                onClick={() => up((n: any) => { n.review.score = i + 1; })}>{i + 1}</button>
            ))}
          </div>
        </Card>
        <Card title="Week schedule" icon={Clock} className="lg:col-span-2">
          <ul className="space-y-2">
            {days.flatMap((d) => eventsOn(p, d).map((e: any) => (
              <li key={`${d}-${e.id}`} className="clay-row flex items-center gap-2.5 text-sm">
                <span className="text-xs font-bold text-[#896A43] w-[5.5rem] flex-none">{parseKey(d).toLocaleDateString("en-GB", { weekday: "short" })} all day</span>
                <span className="flex-1">{e.title}</span><span className="chip !py-0.5 !px-2 !text-[.65rem]">{e.kind}</span></li>)))}
            {days.flatMap((d) => (p.schedule[d] || []).map((it: any) => ({ ...it, day: d })))
              .sort((a: any, b: any) => a.day.localeCompare(b.day) || a.time.localeCompare(b.time))
              .map((it: any) => (
                <li key={`${it.day}-${it.id}`} className="clay-row flex items-center gap-2.5">
                  <input type="checkbox" checked={it.done} aria-label={it.title}
                    onChange={(e) => up((n: any) => {
                      const x = (n.schedule[it.day] || []).find((y: any) => y.id === it.id);
                      if (x) x.done = e.target.checked;
                    })} />
                  <span className="text-xs font-bold text-[#896A43] w-[5.5rem] flex-none">
                    {parseKey(it.day).toLocaleDateString("en-GB", { weekday: "short" })} {it.time}</span>
                  <span className={`text-sm flex-1 [overflow-wrap:anywhere] ${it.done ? "line-through opacity-55" : ""}`}>{it.title}</span>
                  <span className="chip !py-0.5 !px-2 !text-[.65rem] flex-none">{it.area}</span>
                </li>
              ))}
            {days.every((d) => !(p.schedule[d] || []).length && !eventsOn(p, d).length) && <li className="small italic">Nothing planned this week yet.</li>}
          </ul>
          <div className="flex gap-2 mt-4 flex-wrap">
            <select className="inp !w-[150px]" value={effectivePlanDay} aria-label="Week plan day"
              onChange={(e) => setPlanDay(e.target.value)}>
              {days.map((d) => (
                <option key={d} value={d}>{parseKey(d).toLocaleDateString("en-GB", { weekday: "long" })} {parseKey(d).getDate()}</option>
              ))}
            </select>
            <input type="time" className="inp !w-[7.5rem]" value={planTime} aria-label="Week plan time"
              onChange={(e) => setPlanTime(e.target.value)} />
            <input className="inp flex-1 min-w-[150px]" value={planTitle} placeholder="Add to this week…" aria-label="Week plan item"
              onChange={(e) => setPlanTitle(e.target.value)} />
            <button className="btn" onClick={() => {
              if (!planTitle.trim()) return;
              const d = effectivePlanDay;
              up((n: any) => { (n.schedule[d] ||= []).push({ id: uid(), time: planTime, title: planTitle.trim(), area: "Career", done: false }); });
              setPlanTitle("");
            }}><Plus size={15} />Add item</button>
          </div>
        </Card>
        <Card title="Seven days" icon={CalendarDays} className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
            {days.map((d) => {
              const items = p.schedule[d] || [];
              return (
                <button key={d} onClick={() => { up((n: any) => { n.date = d; }); go("Today"); }}
                  className={`clay-tile text-left border p-3 min-h-[130px] ${d === p.date ? "bg-[#EAD9B8]" : "bg-[#FFF9EC]"}`}>
                  <p className="font-display font-semibold">
                    {parseKey(d).toLocaleDateString("en-GB", { weekday: "short" })} {parseKey(d).getDate()}
                  </p>
                  <DayEvents p={p} date={d} />
                  {items.slice(0, 3).map((it: any) => (
                    <p key={it.id} className={`text-[.7rem] mt-1 leading-snug [overflow-wrap:anywhere] ${it.done ? "line-through opacity-50" : ""}`}>
                      {it.time} {it.title}</p>
                  ))}
                  {items.length > 3 && <p className="text-[.7rem] opacity-60 mt-1">+{items.length - 3} more</p>}
                  {items.length === 0 && !eventsOn(p, d).length && <p className="text-[.7rem] italic opacity-50 mt-1">Open day</p>}
                </button>
              );
            })}
          </div>
        </Card>
        <Card title="Month at a glance" icon={Moon} className="lg:col-span-2">
          <p className="small mb-3">Tap a day to open it · {monthDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
          <div className="grid grid-cols-7 gap-1.5 max-w-xl">
            {["Mo","Tu","We","Th","Fr","Sa","Su"].map((d) => (
              <span key={d} className="text-center text-[.65rem] uppercase tracking-wider opacity-60">{d}</span>
            ))}
            {cal.map((d) => {
              const inMonth = parseKey(d).getMonth() === monthDate.getMonth();
              const has = (p.schedule[d] || []).length > 0 || eventsOn(p, d).length > 0;
              return (
                <button key={d} aria-label={fmtDay(d)}
                  onClick={() => { up((n: any) => { n.date = d; }); go("Today"); }}
                  className={`aspect-square rounded-lg border text-sm font-display font-semibold relative ${d === p.date ? "bg-[#65172B] text-[#F6EFDF] border-[#B58A45]" : "border-[#B58A4540]"} ${inMonth ? "" : "opacity-35"}`}>
                  {parseKey(d).getDate()}
                  {has && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#C94F73]" />}
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ---------- Today ---------- */
function Today({ s }: any) {
  const { p, up } = s;
  const [time, setTime] = useState("12:00"); const [title, setTitle] = useState(""); const [area, setArea] = useState("Career");
  const items = [...(p.schedule[p.date] || [])].sort((a: any, b: any) => a.time.localeCompare(b.time));
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Today</h1>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => up((n: any) => { n.date = addDays(n.date, -1); })}>
            <ChevronLeft size={15} />Previous</button>
          <button className="btn" onClick={() => up((n: any) => { n.date = s.indiaToday; })}>Today</button>
          <button className="btn btn-ghost" onClick={() => up((n: any) => { n.date = addDays(n.date, 1); })}>
            Next<ChevronRight size={15} /></button>
        </div>
      </div>
      <p className="italic mt-2">{fmtDay(p.date)}</p>
      <DayEvents p={p} date={p.date} />
      <div className="grid gap-5 mt-6 lg:grid-cols-2 items-start">
        <Card title="Schedule" icon={Clock}>
          <ul className="space-y-2.5">
            {items.map((it: any) => (
              <li key={it.id} className="clay-row flex items-center gap-2.5">
                <input type="checkbox" checked={it.done} aria-label={it.title}
                  onChange={(e) => up((n: any) => {
                    const x = n.schedule[n.date].find((y: any) => y.id === it.id); if (x) x.done = e.target.checked;
                  })} />
                <input type="time" className="inp !w-[6.8rem] !py-1 !px-2 flex-none" value={it.time}
                  aria-label={`Edit time of ${it.title}`}
                  onChange={(e) => e.target.value && up((n: any) => {
                    const x = n.schedule[n.date].find((y: any) => y.id === it.id); if (x) x.time = e.target.value;
                  })} />
                <input className={`inp flex-1 min-w-[110px] !py-1.5 ${it.done ? "line-through opacity-55" : ""}`} value={it.title}
                  aria-label={`Edit ${it.title}`}
                  onChange={(e) => up((n: any) => {
                    const x = n.schedule[n.date].find((y: any) => y.id === it.id); if (x) x.title = e.target.value;
                  })} />
                <span className="chip !py-0.5 !px-2 !text-[.65rem] flex-none">{it.area}</span>
                <button className="opacity-50 hover:opacity-100 flex-none" aria-label={`Remove ${it.title}`}
                  onClick={() => up((n: any) => { n.schedule[n.date] = n.schedule[n.date].filter((y: any) => y.id !== it.id); })}>
                  <X size={15} /></button>
              </li>
            ))}
            {items.length === 0 && <li className="small italic">A blank page of a day.</li>}
          </ul>
          <div className="flex gap-2 mt-4 flex-wrap">
            <input type="time" className="inp !w-[7.5rem]" value={time} aria-label="Block time" onChange={(e) => setTime(e.target.value)} />
            <input className="inp flex-1 min-w-[140px]" value={title} placeholder="Add a block…" aria-label="Block name"
              onChange={(e) => setTitle(e.target.value)} />
            <select className="inp !w-[130px]" value={area} aria-label="Block area" onChange={(e) => setArea(e.target.value)}>
              {AREAS.map((a) => <option key={a}>{a}</option>)}
            </select>
            <button className="btn" onClick={() => {
              if (!title.trim()) return;
              up((n: any) => { (n.schedule[n.date] ||= []).push({ id: uid(), time, title: title.trim(), area, done: false }); });
              setTitle("");
            }}><Plus size={15} />Add block</button>
          </div>
        </Card>

        <TodoCards s={s} />

        <Card title="The one thing" icon={Crown} velvet>
          <div className="flex items-start gap-3">
            <input type="checkbox" checked={!!p.oneThingDone} aria-label="The one thing done" className="mt-2"
              onChange={(e) => up((n: any) => { n.oneThingDone = e.target.checked; })} />
            <textarea className={`inp font-display !text-2xl italic ${p.oneThingDone ? "line-through opacity-60" : ""}`}
              rows={2} value={p.oneThing} aria-label="The one thing"
              onChange={(e) => up((n: any) => { n.oneThing = e.target.value; })} />
          </div>
          <p className="small mt-2 italic">If this happens, today counts.</p>
        </Card>

        <Card title="Grateful for" icon={Heart}>
          <div className="space-y-2">
            {p.grateful.map((g: string, i: number) => (
              <div key={i} className="flex items-center gap-3">
                <Lotus size={22} />
                <input className="inp" value={g} placeholder={`Gratitude ${i + 1}…`} aria-label={`Gratitude ${i + 1}`}
                  onChange={(e) => up((n: any) => { n.grateful[i] = e.target.value; })} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Focus session" icon={Flame}>
          <FocusTimer onLog={() => up((n: any) => { n.focusGarden += 1; })} />
        </Card>

        <Card title="Focus garden" icon={Flower2}>
          <div className="flex flex-wrap gap-1 min-h-[44px]">
            {Array.from({ length: Math.min(48, p.focusGarden) }).map((_, i) => (
              <span key={i} className="garden-bloom" style={{ ["--d" as any]: `${Math.min(i * 45, 900)}ms` }}>
                <Lotus size={30} color={["#C94F73", "#B66E76", "#E88CA5", "#B58A45"][i % 4]}
                  className={i % 5 === 0 ? "anim-sway" : ""} />
              </span>
            ))}
            {p.focusGarden === 0 && <p className="small italic">No blooms yet — one focus session plants the first.</p>}
          </div>
          <p className="small mt-2">{p.focusGarden} sessions bloomed. Each logged focus session adds a lotus.</p>
          <button className="btn btn-ghost mt-2" onClick={() => up((n: any) => { n.focusGarden += 1; })}>
            <Plus size={14} />Plant one now</button>
        </Card>

        <Card title="Morning ritual" icon={Sun}>
          <CheckItems items={p.morning} onToggle={toggleIn(up, "morning")} onRemove={removeIn(up, "morning")} />
          <AddRow placeholder="Add to the ritual…" onAdd={(v: string) =>
            up((n: any) => n.morning.push({ id: uid(), label: v, done: false }))} />
        </Card>

        <Card title="Evening ritual" icon={Moon} velvet>
          <CheckItems items={p.evening} onToggle={toggleIn(up, "evening")} onRemove={removeIn(up, "evening")} />
          <AddRow placeholder="Add to the ritual…" onAdd={(v: string) =>
            up((n: any) => n.evening.push({ id: uid(), label: v, done: false }))} />
        </Card>
      </div>
    </div>
  );
}

/* ---------- Wealth ---------- */
function CoinJar({ amount, goal, currency, dropping }: any) {
  const pct = goal > 0 ? Math.min(1, amount / goal) : 0;
  const filledRows = amount > 0 ? Math.max(1, Math.round(pct * 11)) : 0;
  const shades = ["#E9C87E", "#D9B878", "#C9A86A", "#F1D79A", "#B58A45"];
  const pile: any[] = [];
  for (let r = 0; r < filledRows; r++) {
    const y = 294 - r * 15;
    const offset = r % 2 ? 10 : -6;
    const count = r === filledRows - 1 && pct < 1 ? 4 : 5;
    for (let c = 0; c < count; c++) {
      const x = 78 + c * 36 + offset + (count === 4 ? 18 : 0);
      pile.push(
        <ellipse key={`${r}-${c}`} cx={x} cy={y} rx="23" ry="9.5"
          fill={shades[(r + c) % shades.length]} stroke="#896A43" strokeWidth="1.4"
          transform={`rotate(${(r + c) % 3 - 1} ${x} ${y})`} />,
        <ellipse key={`i-${r}-${c}`} cx={x} cy={y - 1} rx="15" ry="5" fill="none"
          stroke="#FFF3D688" strokeWidth="1.2" />,
      );
    }
  }
  const jarPath = "M98 62 L202 62 C202 88 240 98 242 138 L238 286 Q236 314 208 314 L92 314 Q64 314 62 286 L58 138 C60 98 98 88 98 62 Z";
  return (
    <div className="relative mx-auto w-[min(320px,82vw)]" aria-hidden>
      {dropping && dropping.coins.map((c: any, i: number) => (
        <span key={`${dropping.id}-${i}`} className="coin-fall"
          style={{
            left: `calc(50% + ${c.x}px)`, width: c.size, height: c.size,
            fontSize: c.size * 0.48, animationDelay: `${c.delay}s`,
            animationDuration: `${c.dur}s`,
            ["--drift" as any]: `${c.drift}px`, ["--fall" as any]: `${c.fall}px`,
          } as any}>{currency}</span>
      ))}
      {dropping && [-58, -30, 0, 32, 60].map((x, i) => (
        <span key={x} className="coin-sparkle"
          style={{ left: `calc(50% + ${x}px)`, animationDelay: `${0.55 + i * 0.12}s` }}>✦</span>
      ))}
      <div className={dropping ? "anim-jar-receive" : ""}>
        <svg viewBox="0 0 300 340" className="w-full h-auto block drop-shadow-[0_24px_28px_rgba(42,10,22,.45)]">
          <defs>
            <linearGradient id="jarBrass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F1D79A" /><stop offset="55%" stopColor="#B58A45" />
              <stop offset="100%" stopColor="#896A43" />
            </linearGradient>
            <linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFF8E8" stopOpacity=".28" />
              <stop offset="45%" stopColor="#FFF8E8" stopOpacity=".05" />
              <stop offset="100%" stopColor="#E9C87E" stopOpacity=".18" />
            </linearGradient>
            <clipPath id="coinJarClip"><path d={jarPath} /></clipPath>
          </defs>
          <ellipse cx="150" cy="324" rx="94" ry="10" fill="#2A0A16" opacity=".4" />
          <path d={jarPath} fill="url(#jarGlass)" />
          <g clipPath="url(#coinJarClip)">
            {pile}
            {amount > 0 && (
              <>
                <circle cx="90" cy="282" r="17" fill="#E9C87E" stroke="#896A43" strokeWidth="2" />
                <text x="90" y="289" textAnchor="middle" fontSize="17" fontWeight="bold"
                  fill="#65172B" fontFamily="Georgia, serif">{currency}</text>
                <circle cx="212" cy="284" r="15" fill="#D9B878" stroke="#896A43" strokeWidth="2" />
                <text x="212" y="290" textAnchor="middle" fontSize="15" fontWeight="bold"
                  fill="#65172B" fontFamily="Georgia, serif">{currency}</text>
              </>
            )}
            <path d="M84 126 C79 182 81 242 88 294" fill="none" stroke="#FFFFFF"
              strokeOpacity=".38" strokeWidth="10" strokeLinecap="round" />
            <path d="M222 140 C226 196 224 248 218 290" fill="none" stroke="#FFFFFF"
              strokeOpacity=".16" strokeWidth="7" strokeLinecap="round" />
          </g>
          <path d={jarPath} fill="#FFFFFF" fillOpacity=".05" stroke="#D9B878" strokeWidth="3" />
          <path d="M97 76 H203 M97 86 H203" stroke="#D9B878" strokeOpacity=".65" strokeWidth="2.5" />
          <ellipse cx="150" cy="60" rx="54" ry="13" fill="#380B1A" stroke="url(#jarBrass)" strokeWidth="5" />
          <ellipse cx="150" cy="60" rx="40" ry="8" fill="#1D060F" />
          <g transform="translate(240 40) rotate(28)">
            <ellipse rx="42" ry="13" fill="url(#jarBrass)" stroke="#896A43" strokeWidth="1.5" />
            <ellipse rx="29" ry="8" fill="#B58A45" />
            <circle cy="-9" r="7" fill="url(#jarBrass)" stroke="#896A43" />
          </g>
          <g>
            <rect x="112" y="96" width="76" height="30" rx="15" fill="#65172B" stroke="#D9B878" strokeWidth="1.6" />
            <text x="150" y="117" textAnchor="middle" fontSize="18" fontWeight="bold"
              fill="#E9C87E" fontFamily="Georgia, serif">{currency}</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
function Wealth({ s }: any) {
  const { p, up } = s;
  const w = p.wealth;
  const [cat, setCat] = useState("Food"); const [amt, setAmt] = useState("");
  const [spendDate, setSpendDate] = useState(s.indiaToday); const [spendNote, setSpendNote] = useState("");
  const [incomeAmt, setIncomeAmt] = useState("");
  const [coinDrop, setCoinDrop] = useState<any>(null);
  const [jarMsg, setJarMsg] = useState("");
  const coinTimer = useRef<number | null>(null);
  const incomeFocusRef = useRef<number | null>(null);
  const triggerCoins = (amount: number) => {
    const count = Math.min(18, Math.max(7, Math.round(Math.log10(amount + 1) * 5)));
    const coins = Array.from({ length: count }, (_, i) => ({
      x: Math.round(Math.random() * 92 - 46),
      drift: Math.round(Math.random() * 36 - 18),
      fall: Math.round(126 + Math.random() * 44),
      size: Math.round(30 + Math.random() * 14),
      delay: i * 0.07 + Math.random() * 0.04,
      dur: 0.95 + Math.random() * 0.35,
    }));
    setCoinDrop({ id: Date.now(), coins });
    setJarMsg(`${money(amount, w.currency)} of income fell into the jar.`);
    if (coinTimer.current) window.clearTimeout(coinTimer.current);
    coinTimer.current = window.setTimeout(() => setCoinDrop(null), 2800);
  };
  const addIncomeToJar = () => {
    const amount = Number(incomeAmt);
    if (!amount || amount <= 0) { setJarMsg("Write the income amount first, then drop it in."); return; }
    up((n: any) => { n.wealth.jar.amount += amount; });
    setIncomeAmt("");
    triggerCoins(amount);
  };
  const maxIncome = Math.max(1, ...w.months.map((m: any) => m.income), w.targets.income / 12);
  const spendTotal = w.spending.reduce((a: number, x: any) => a + x.amount, 0);
  const COLORS = ["#65172B", "#27676A", "#B58A45", "#B66E76", "#45513A", "#B76E55", "#79263B", "#896A43"];
  const spendByCat = Object.entries(w.spending.reduce((m: any, x: any) => {
    m[x.cat] = (m[x.cat] || 0) + x.amount; return m;
  }, {})).map(([catName, amount]) => ({ cat: catName, amount: amount as number }));
  let acc = 0;
  const donut = spendByCat.map((x: any, i: number) => {
    const from = spendTotal ? acc / spendTotal * 360 : 0;
    acc += x.amount;
    const to = spendTotal ? acc / spendTotal * 360 : 0;
    return `${COLORS[i % COLORS.length]} ${from}deg ${to}deg`;
  }).join(", ");
  const num = (label: string, value: number, set: (n: any, v: number) => void) => (
    <label className="block">
      <span className="small">{label}</span>
      <input type="number" className="inp mt-1" value={value} aria-label={label}
        onChange={(e) => up((n: any) => set(n, Number(e.target.value)))} />
    </label>
  );
  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Wealth</h1>
      <p className="italic mt-2 max-w-2xl text-[.95rem] leading-relaxed">
        Money is a goal too. Set your 2027 targets once, then log each month in two minutes.
      </p>
      <div className="grid gap-5 mt-6 lg:grid-cols-2 items-start">
        <Card title="Jar of coins" icon={Coins} velvet className="lg:col-span-2">
          <div className="grid gap-6 sm:grid-cols-[320px_1fr] items-center">
            <div id="coin-jar">
              <CoinJar amount={w.jar.amount} goal={w.jar.goal} currency={w.currency} dropping={coinDrop} />
            </div>
            <div className="min-w-0">
              <div className="flex gap-2 flex-wrap">
                <input className="inp flex-1 min-w-[140px]" value={w.jar.name} aria-label="Jar name"
                  onChange={(e) => up((n: any) => { n.wealth.jar.name = e.target.value; })} />
                <input type="number" className="inp !w-[120px]" value={w.jar.goal} aria-label="Jar goal"
                  onChange={(e) => up((n: any) => { n.wealth.jar.goal = Number(e.target.value); })} />
              </div>
              <p className="font-display text-4xl font-semibold mt-4">
                {money(w.jar.amount, w.currency)} <span className="text-lg opacity-60">of {money(w.jar.goal, w.currency)}</span></p>
              <div className="h-4 rounded-full bg-white/15 mt-2 overflow-hidden border border-[#D9B87855]">
                <div className="h-full bg-gradient-to-r from-[#B58A45] to-[#E9C87E] transition-all duration-700"
                  style={{ width: `${Math.min(100, w.jar.amount / Math.max(1, w.jar.goal) * 100)}%` }} />
              </div>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <p className="small">
                  {w.jar.goal > 0 ? `${Math.min(100, Math.round(w.jar.amount / w.jar.goal * 100))}% saved` : ""}
                  {w.jar.goal > 0 && w.jar.amount >= w.jar.goal
                    ? " · The jar is full — overflowing."
                    : " · Every bit of income you add falls in as coins."}
                </p>
                {w.jar.goal > 0 && w.jar.amount >= w.jar.goal && <span className="goal-stamp">Goal reached</span>}
              </div>
              <label className="small block mt-4">Income received</label>
              <div className="flex gap-2 mt-1 flex-wrap">
                <input type="number" className="inp flex-1 min-w-[140px]" value={incomeAmt}
                  placeholder={`Amount in ${w.currency}`} aria-label="Income amount for the jar"
                  onChange={(e) => setIncomeAmt(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addIncomeToJar()} />
                <button className="btn btn-gold" onClick={addIncomeToJar}>
                  <Coins size={15} />Drop it in the jar</button>
              </div>
              <p className="small mt-4 mb-2">Quick income drops</p>
              <div className="flex gap-2 flex-wrap">
                {[50, 100, 250].map((v) => (
                  <button key={v} className="btn btn-gold" onClick={() => {
                    up((n: any) => { n.wealth.jar.amount += v; });
                    triggerCoins(v);
                  }}>+{money(v, w.currency)}</button>
                ))}
                <button className="btn btn-ghost" disabled={w.jar.amount <= 0} onClick={() => {
                  const taken = Math.min(50, w.jar.amount);
                  up((n: any) => { n.wealth.jar.amount = Math.max(0, n.wealth.jar.amount - 50); });
                  setJarMsg(`${money(taken, w.currency)} taken out of the jar.`);
                }}>−{money(50, w.currency)}</button>
              </div>
              <p className="small italic mt-3 min-h-[1.2rem]" aria-live="polite">
                {jarMsg || "Logging income in the monthly log below drops coins in too."}
              </p>
            </div>
          </div>
        </Card>

        <Card title="2027 targets" icon={Target}>
          <label className="block mb-3 max-w-[180px]">
            <span className="small">Currency</span>
            <select className="inp mt-1" value={w.currency} aria-label="Currency"
              onChange={(e) => up((n: any) => { n.wealth.currency = e.target.value; })}>
              {["€", "$", "£", "₹"].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {num("Income target", w.targets.income, (n, v) => { n.wealth.targets.income = v; })}
            {num("Saving target", w.targets.saving, (n, v) => { n.wealth.targets.saving = v; })}
            {num("Investing target", w.targets.investing, (n, v) => { n.wealth.targets.investing = v; })}
            {num("Net worth target", w.targets.netWorth, (n, v) => { n.wealth.targets.netWorth = v; })}
            {num("Net worth now", w.netWorthNow, (n, v) => { n.wealth.netWorthNow = v; })}
          </div>
          <div className="h-2.5 rounded-full bg-[#B58A4533] mt-4 overflow-hidden">
            <div className="bar-slide h-full bg-gradient-to-r from-[#27676A] to-[#B58A45]"
              style={{ width: `${Math.min(100, w.netWorthNow / Math.max(1, w.targets.netWorth) * 100)}%` }} />
          </div>
          <p className="small mt-2">{money(w.netWorthNow, w.currency)} of {money(w.targets.netWorth, w.currency)} net worth.</p>
        </Card>

        <Card title="Income by month" icon={Wallet}>
          <div className="relative h-44 flex items-end gap-2 pt-4">
            <div className="absolute left-0 right-0 border-t-2 border-dashed border-[#B58A45]"
              style={{ bottom: `${(w.targets.income / 12) / maxIncome * 100}%` }}>
              <span className="absolute -top-5 right-0 text-[.65rem] uppercase tracking-wide opacity-70">
                monthly target {money(w.targets.income / 12, w.currency)}</span>
            </div>
            {w.months.map((m: any, mi: number) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[.65rem] opacity-70">{Math.round(m.income / 100) / 10}k</span>
                <div className="bar-grow w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#4A1022] to-[#B66E76]"
                  style={{ height: `${m.income / maxIncome * 78}%`, animationDelay: `${mi * 0.1}s` }} />
                <span className="text-xs font-bold">{m.month}</span>
              </div>
            ))}
            {w.months.length === 0 && <p className="small italic">Log your first month below.</p>}
          </div>
        </Card>

        <Card title="Monthly log" icon={CalendarDays} className="lg:col-span-2">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-sm min-w-[520px]">
              <thead><tr className="text-left small">
                <th className="py-1 pr-2">Month</th><th className="py-1 pr-2">Income</th>
                <th className="py-1 pr-2">Saved</th><th className="py-1 pr-2">Invested</th><th />
              </tr></thead>
              <tbody>
                {w.months.map((m: any, i: number) => (
                  <tr key={i} className="border-t border-[#B58A4533]">
                    <td className="py-1.5 pr-2 font-display font-semibold">{m.month}</td>
                    {(["income", "saved", "invested"] as const).map((k) => (
                      <td key={k} className="py-1.5 pr-2">
                        <input type="number" className="inp !py-1.5" value={m[k]} aria-label={`${m.month} ${k}`}
                          onFocus={() => { if (k === "income") incomeFocusRef.current = m.income; }}
                          onBlur={() => {
                            if (k !== "income") return;
                            const before = incomeFocusRef.current;
                            incomeFocusRef.current = null;
                            const diff = m.income - (before ?? m.income);
                            // Coins fall in the jar above; the page
                            // stays where the reader left it.
                            if (diff > 0) triggerCoins(diff);
                          }}
                          onChange={(e) => up((n: any) => { n.wealth.months[i][k] = Number(e.target.value); })} />
                      </td>
                    ))}
                    <td><button className="opacity-50 hover:opacity-100" aria-label={`Remove ${m.month}`}
                      onClick={() => up((n: any) => { n.wealth.months.splice(i, 1); })}><X size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn mt-3" onClick={() => up((n: any) => {
            const names = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
            const last = n.wealth.months[n.wealth.months.length - 1]?.month;
            const next = last && names.includes(last)
              ? names[(names.indexOf(last) + 1) % 12]
              : names[n.wealth.months.length % 12];
            n.wealth.months.push({ month: next, income: 0, saved: 0, invested: 0 });
          })}><Plus size={15} />Log a month</button>
          <p className="small mt-2">Saved so far {money(w.months.reduce((a: number, m: any) => a + m.saved, 0), w.currency)} ·
            invested {money(w.months.reduce((a: number, m: any) => a + m.invested, 0), w.currency)}.</p>
        </Card>

        <Card title="Where this month went" icon={ShoppingBasket} className="lg:col-span-2">
          <div className="flex items-center gap-5 flex-wrap">
            <div className="anim-donut w-36 h-36 rounded-full flex-none relative"
              style={{ background: spendTotal ? `conic-gradient(${donut})` : "#B58A4533" }}>
              <div className="absolute inset-[22%] rounded-full parchment flex items-center justify-center text-center">
                <span className="font-display font-bold leading-tight">{money(spendTotal, w.currency)}<br />
                  <span className="text-[.6rem] uppercase tracking-wider opacity-60">this month</span></span>
              </div>
            </div>
            <ul className="flex-1 min-w-[170px] space-y-1.5">
              {w.spending.map((x: any, i: number) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded flex-none"
                    style={{ background: COLORS[Math.max(0, spendByCat.findIndex((c: any) => c.cat === x.cat)) % COLORS.length] }} />
                  <span className="flex-1 [overflow-wrap:anywhere]">{x.cat}
                    {(x.date || x.note) && <span className="small block">{x.date ? fmtShort(x.date) : ""}{x.date && x.note ? " · " : ""}{x.note || ""}</span>}
                  </span>
                  <strong>{money(x.amount, w.currency)}</strong>
                  <button className="opacity-50 hover:opacity-100" aria-label={`Remove ${x.cat} spending`}
                    onClick={() => up((n: any) => { n.wealth.spending.splice(i, 1); })}><X size={14} /></button>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex gap-2 mt-4 flex-wrap">
            <select className="inp !w-[140px]" value={cat} aria-label="Spending category"
              onChange={(e) => setCat(e.target.value)}>
              {["Food", "Beauty", "Shopping", "Travel", "Health", "Giving", "Home", "Other"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input type="number" className="inp !w-[110px]" value={amt} placeholder="Amount" aria-label="Spending amount"
              onChange={(e) => setAmt(e.target.value)} />
            <input type="date" className="inp !w-[9.5rem]" value={spendDate} aria-label="Spending date"
              onChange={(e) => setSpendDate(e.target.value)} />
            <input className="inp flex-1 min-w-[130px]" value={spendNote} placeholder="Note (optional)" aria-label="Spending note"
              onChange={(e) => setSpendNote(e.target.value)} />
            <button className="btn" onClick={() => {
              if (!cat.trim() || !(Number(amt) > 0)) return;
              up((n: any) => n.wealth.spending.push({
                cat: cat.trim(), amount: Number(amt), date: spendDate, note: spendNote.trim(),
              }));
              setAmt(""); setSpendNote("");
            }}>Add spending</button>
          </div>
        </Card>

        <Card title="My money statement" icon={Feather} className="lg:col-span-2">
          <textarea className="inp font-display !text-2xl italic text-center" rows={2} value={w.statement}
            aria-label="My money statement" placeholder="Money comes to me…"
            onChange={(e) => up((n: any) => { n.wealth.statement = e.target.value; })} />
        </Card>
      </div>
    </div>
  );
}

/* ---------- Time ---------- */
function TimeAI({ s }: any) {
  const { p, up } = s;
  const [name, setName] = useState(""); const [hours, setHours] = useState("2"); const [mode, setMode] = useState("automate");
  const MODES = ["keep", "delegate", "automate", "drop"];
  const total = (m: string) => p.timeItems.filter((t: any) => t.mode === m).reduce((a: number, t: any) => a + t.hours, 0);
  const back = total("delegate") + total("automate") + total("drop");
  const all = Math.max(1, p.timeItems.reduce((a: number, t: any) => a + t.hours, 0));
  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Buy back your time</h1>
      <p className="italic mt-2 max-w-2xl text-[.95rem] leading-relaxed">
        List what fills your week, then decide for each thing: keep it, hand it to someone, automate it, or drop it.
      </p>
      <div className="grid gap-5 mt-6 lg:grid-cols-2 items-start">
        <Card title="My week, task by task" icon={Clock}>
          <p className="small mb-3">Hours per week</p>
          <ul className="space-y-2">
            {p.timeItems.map((t: any) => (
              <li key={t.id} className="flex items-center gap-2 flex-wrap">
                <span className="text-sm flex-1 min-w-[150px] [overflow-wrap:anywhere]">{t.name}</span>
                <input type="number" className="inp !w-[70px] !py-1.5" value={t.hours} aria-label={`${t.name} hours`}
                  onChange={(e) => up((n: any) => { n.timeItems.find((x: any) => x.id === t.id).hours = Math.max(0, Number(e.target.value) || 0); })} />
                <span className="small">h</span>
                <select className="inp !w-[125px] !py-1.5 capitalize" value={t.mode} aria-label={`${t.name} mode`}
                  onChange={(e) => up((n: any) => { n.timeItems.find((x: any) => x.id === t.id).mode = e.target.value; })}>
                  {MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <button className="opacity-50 hover:opacity-100" aria-label={`Remove ${t.name}`}
                  onClick={() => up((n: any) => { n.timeItems = n.timeItems.filter((x: any) => x.id !== t.id); })}><X size={15} /></button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 mt-4 flex-wrap">
            <input className="inp flex-1 min-w-[150px]" value={name} placeholder="What fills your week?" aria-label="Task name"
              onChange={(e) => setName(e.target.value)} />
            <input type="number" className="inp !w-[75px]" value={hours} aria-label="Task hours" onChange={(e) => setHours(e.target.value)} />
            <select className="inp !w-[125px] capitalize" value={mode} aria-label="Task mode" onChange={(e) => setMode(e.target.value)}>
              {MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button className="btn" onClick={() => {
              if (!name.trim()) return;
              up((n: any) => n.timeItems.push({ id: uid(), name: name.trim(), hours: Math.max(0, Number(hours) || 0), mode }));
              setName("");
            }}>Add task</button>
          </div>
        </Card>

        <div className="space-y-5">
          <Card title="Hours you get back" icon={Hourglass} velvet>
            <p className="font-display text-6xl font-semibold">{back}<span className="text-2xl"> h / week</span></p>
            <label className="small block mt-3">Your hourly rate ({p.wealth.currency})</label>
            <input type="number" className="inp mt-1 max-w-[160px]" value={p.hourlyRate} aria-label="Hourly rate"
              onChange={(e) => up((n: any) => { n.hourlyRate = Math.max(0, Number(e.target.value) || 0); })} />
            <p className="small mt-3">That time is worth {money(back * p.hourlyRate, p.wealth.currency)} a week —
              {" "}{money(back * p.hourlyRate * 52, p.wealth.currency)} a year of your life, returned.</p>
          </Card>
          <Card title="Where your hours go" icon={Target}>
            {MODES.map((m) => (
              <div key={m} className="mb-3">
                <div className="flex justify-between text-sm capitalize"><span>{m}</span><strong>{total(m)}h</strong></div>
                <div className="h-3 rounded-full bg-[#B58A4533] overflow-hidden mt-1">
                  <div className="bar-slide h-full rounded-full" style={{
                    width: `${total(m) / all * 100}%`,
                    background: { keep: "#65172B", delegate: "#B58A45", automate: "#27676A", drop: "#B66E76" }[m],
                  }} />
                </div>
              </div>
            ))}
          </Card>

        </div>
      </div>
    </div>
  );
}

/* ---------- Library ---------- */
// Dark lettering on pale spines, cream on dark ones.
function inkFor(hex?: string) {
  if (!hex) return "#F6EFDF";
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#2b0712" : "#F6EFDF";
}
function Library({ s }: any) {
  const { p, up } = s;
  const [sel, setSel] = useState<string | null>(null);
  const [title, setTitle] = useState(""); const [author, setAuthor] = useState(""); const [pages, setPages] = useState("300");
  const [curPage, setCurPage] = useState("0"); const [status, setStatus] = useState("want"); const [rating, setRating] = useState("0");
  const book = p.books.find((b: any) => b.id === sel) || p.books.find((b: any) => b.status === "reading") || p.books[0];
  const [shown, setShown] = useState<any>(null);
  const out = shown && p.books.find((b: any) => b.id === shown.id);
  const addCover = (id: string) => s.pickPhoto((key: string) => up((n: any) => { n.books.find((y: any) => y.id === id).cover = key; }));
  const dropCover = (id: string) => up((n: any) => { delete n.books.find((y: any) => y.id === id).cover; });
  const finished = p.books.filter((b: any) => b.status === "finished");
  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Library</h1>
      <p className="italic mt-2 max-w-2xl text-[.95rem] leading-relaxed">
        The books that shape your year. Tap a spine to pull the book out, add its cover, or update your reading below.
      </p>
      <Card title="Add a book" icon={Plus} className="mt-6">
        <div className="flex gap-2 flex-wrap">
          <input className="inp flex-1 min-w-[170px]" value={title} placeholder="Title" aria-label="Book title"
            onChange={(e) => setTitle(e.target.value)} />
          <input className="inp flex-1 min-w-[140px]" value={author} placeholder="Author" aria-label="Book author"
            onChange={(e) => setAuthor(e.target.value)} />
          <input type="number" className="inp !w-[100px]" value={pages} aria-label="Book pages" placeholder="Pages"
            onChange={(e) => setPages(e.target.value)} />
          <input type="number" className="inp !w-[110px]" value={curPage} aria-label="Current page" placeholder="On page"
            onChange={(e) => setCurPage(e.target.value)} />
          <select className="inp !w-[150px]" value={status} aria-label="Book status" onChange={(e) => setStatus(e.target.value)}>
            <option value="want">Want to read</option>
            <option value="reading">Reading now</option>
            <option value="finished">Finished</option>
          </select>
          <select className="inp !w-[120px]" value={rating} aria-label="Star rating" onChange={(e) => setRating(e.target.value)}>
            {[0, 1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r ? `${r} star${r > 1 ? "s" : ""}` : "No rating"}</option>)}
          </select>
          <button className="btn" onClick={() => {
            if (!title.trim()) return;
            const total = Math.max(1, Number(pages) || 1);
            up((n: any) => n.books.push({
              id: uid(), title: title.trim(), author: author.trim(), pages: total,
              status, page: status === "finished" ? total : Math.max(0, Math.min(total, Number(curPage) || 0)),
              rating: Number(rating) || 0, finished: status === "finished" ? s.indiaToday : "",
            }));
            setTitle(""); setAuthor(""); setCurPage("0"); setRating("0");
          }}>Add a book</button>
        </div>
        <p className="small mt-3">{finished.length} finished · {p.books.filter((b: any) => b.status === "reading").length} reading now ·
          {" "}{p.books.filter((b: any) => b.status === "want").length} on the pile ·
          {" "}{finished.reduce((a: number, b: any) => a + b.pages, 0).toLocaleString()} pages read this year ·
          {" "}average rating {(() => { const rated = p.books.filter((b: any) => b.rating > 0);
            return rated.length ? (rated.reduce((a: number, b: any) => a + b.rating, 0) / rated.length).toFixed(1) : "—"; })()} stars</p>
      </Card>

      <div className="velvet gold-frame rounded-[22px] mt-5 p-5 sm:p-7 relative overflow-hidden">
        <div className="absolute inset-0 jali opacity-50" aria-hidden />
        <div className="relative">
          <div className="flex items-end gap-1.5 overflow-x-auto no-scrollbar pb-2 min-h-[240px]">
            {p.books.map((b: any, i: number) => (
              <button key={b.id} onClick={(e) => { setSel(b.id); setShown({ id: b.id, from: e.currentTarget.getBoundingClientRect() }); }} aria-label={`${b.title} by ${b.author}`}
                className={`spine flex-none rounded-t-md border px-1.5 py-3 text-left font-display font-semibold text-[#F6EFDF] transition hover:-translate-y-2 ${book?.id === b.id ? "ring-2 ring-[#D9B878] -translate-y-2" : ""}`}
                style={{
                  background: b.color ? `linear-gradient(180deg, ${b.color}, color-mix(in srgb, ${b.color} 70%, #000))` : `linear-gradient(180deg, ${SPINE[i % SPINE.length]}, #380B1A)`,
                  color: inkFor(b.color),
                  borderColor: "#B58A4588", height: `${150 + (b.pages % 90)}px`,
                  opacity: b.status === "want" ? 0.75 : 1, visibility: shown?.id === b.id ? "hidden" : "visible",
                  ["--d" as any]: `${i * 70}ms`,
                }}>
                <span className="text-[.8rem] leading-tight">{b.title}</span>
              </button>
            ))}
            {p.books.length === 0 && <p className="small italic">The shelves await their first book.</p>}
          </div>
          <div className="h-3 rounded bg-gradient-to-r from-[#896A43] via-[#D9B878] to-[#896A43]" aria-hidden />
        </div>
      </div>

      {out && <Book3D book={out} color={out.color || SPINE[p.books.indexOf(out) % SPINE.length]} ink={inkFor(out.color)}
        onColor={(c: string | null) => up((n: any) => { const x = n.books.find((y: any) => y.id === out.id); if (c) x.color = c; else delete x.color; })} url={out.cover ? s.imgUrls[out.cover] : ""} from={shown.from}
        onClose={() => setShown(null)} onCover={() => addCover(out.id)} onRemoveCover={() => dropCover(out.id)}
        onDetails={() => { setShown(null); setTimeout(() => document.getElementById("book-details")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60); }} />}

      <div className="grid gap-5 mt-5 lg:grid-cols-3 items-start">
        {book && (
          <Card title={book.title} icon={BookOpen}>
            <div id="book-details" className="flex gap-2 flex-wrap mb-3">
              {book.cover && s.imgUrls[book.cover] && <img src={s.imgUrls[book.cover]} alt={`Cover of ${book.title}`} className="w-16 h-24 object-cover rounded" />}
              <button className="btn btn-ghost self-end" onClick={() => addCover(book.id)}><Camera size={14} />{book.cover ? "Change cover" : "Add cover photo"}</button>
            </div>
            <p className="small">{book.author} · {book.pages} pages · {book.status === "want" ? "want to read" : book.status}
              {book.finished ? ` · finished ${fmtShort(book.finished)}` : ""}</p>
            <label className="small block mt-3">Page {book.page} of {book.pages}</label>
            <input type="range" min={0} max={book.pages} value={book.page} aria-label="Current page"
              onChange={(e) => up((n: any) => {
                const x = n.books.find((y: any) => y.id === book.id);
                x.page = Number(e.target.value);
                if (x.page >= x.pages) { x.status = "finished"; x.finished = s.indiaToday; }
                else if (x.page > 0) { x.status = "reading"; x.finished = ""; }
              })} />
            <div className="flex items-center gap-1 mt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <button key={i} aria-label={`Rate ${i + 1} stars`}
                  onClick={() => up((n: any) => { n.books.find((y: any) => y.id === book.id).rating = i + 1; })}>
                  <Star size={22} className={i < book.rating ? "text-[#B58A45]" : "opacity-30"}
                    fill={i < book.rating ? "#B58A45" : "none"} />
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-4 flex-wrap">
              <button className="btn btn-gold" disabled={book.page >= book.pages} onClick={() => up((n: any) => {
                const x = n.books.find((y: any) => y.id === book.id);
                x.page = Math.min(x.pages, x.page + 10);
                if (x.status === "want") x.status = "reading";
                if (x.page >= x.pages) { x.status = "finished"; x.finished = s.indiaToday; }
              })}>+10 pages</button>
              <button className="btn" onClick={() => {
                up((n: any) => {
                  const x = n.books.find((y: any) => y.id === book.id);
                  x.status = "finished"; x.page = x.pages; x.finished = s.indiaToday;
                });
                s.celebrate?.(`Finished ${book.title}`);
              }}>Mark finished</button>
              <button className="btn btn-ghost" onClick={() => up((n: any) => {
                const x = n.books.find((y: any) => y.id === book.id); x.status = "reading"; x.finished = "";
              })}>Reading</button>
              <button className="btn btn-ghost" onClick={() => up((n: any) => {
                n.books = n.books.filter((y: any) => y.id !== book.id);
              })}><Trash2 size={14} />Remove</button>
            </div>
          </Card>
        )}
        <Card title="Reading now" icon={Feather}>
          {p.books.filter((b: any) => b.status === "reading").map((b: any) => (
            <button key={b.id} className="block w-full text-left mb-3" onClick={() => setSel(b.id)}>
              <p className="font-display font-semibold text-lg leading-tight">{b.title}</p>
              <p className="small">{b.author} · page {b.page} of {b.pages} · {Math.round(b.page / b.pages * 100)}%</p>
              <div className="h-2 rounded-full bg-[#B58A4533] mt-1 overflow-hidden">
                <div className="h-full bg-[#27676A]" style={{ width: `${b.page / b.pages * 100}%` }} />
              </div>
            </button>
          ))}
          {p.books.every((b: any) => b.status !== "reading") && <p className="small italic">Nothing open just now.</p>}
        </Card>
        <Card title="Next on the pile" icon={Sparkles}>
          {p.books.filter((b: any) => b.status === "want").map((b: any) => (
            <div key={b.id} className="flex items-center gap-2 mb-2.5">
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold leading-tight [overflow-wrap:anywhere]">{b.title}</p>
                <p className="small">{b.author}</p>
              </div>
              <button className="btn btn-ghost flex-none" onClick={() => up((n: any) => {
                n.books.find((y: any) => y.id === b.id).status = "reading"; setSel(b.id);
              })}>Start</button>
            </div>
          ))}
          {p.books.every((b: any) => b.status !== "want") && <p className="small italic">The pile is empty — a bookshop visit is in order.</p>}
        </Card>
        <Card title="Finished books" icon={Trophy}>
          {finished.map((b: any) => (
            <button key={b.id} className="block w-full text-left mb-2.5" onClick={() => setSel(b.id)}>
              <p className="font-display font-semibold leading-tight [overflow-wrap:anywhere]">{b.title}</p>
              <p className="small">{b.author} · {b.pages} pages{b.finished ? ` · finished ${fmtShort(b.finished)}` : ""}
                {b.rating ? ` · ${"★".repeat(b.rating)}${"☆".repeat(5 - b.rating)}` : ""}</p>
            </button>
          ))}
          {finished.length === 0 && <p className="small italic">No finished books yet this year.</p>}
        </Card>
      </div>
    </div>
  );
}

/* ---------- Journal: a physical diary ---------- */
function Journal({ s }: any) {
  const { p, up } = s;
  // Pages live in journal.pages; older saved journals only have entries,
  // so their entries become the first pages (oldest first, no questions).
  const derived = [...(p.journal.entries || [])].reverse()
    .map((e: any) => ({ id: e.id, date: e.date, time: e.time, title: "", text: e.text, prompt: e.prompt }));
  const pages: any[] = p.journal.pages?.length ? p.journal.pages
    : derived.length ? derived
    : [{ id: "first-page", date: s.indiaToday, title: "", text: "" }];

  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 640);
  const [idx, setIdx] = useState(() => Math.max(0, pages.length - 1));
  const [flip, setFlip] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); timers.current.forEach(clearTimeout); };
  }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const step = narrow ? 1 : 2;
  const maxIdx = narrow ? pages.length - 1 : Math.floor((pages.length - 1) / 2) * 2;
  const cur = Math.max(0, Math.min(narrow ? idx : idx - (idx % 2), maxIdx));
  const align = (i: number) => narrow ? i : i - (i % 2);

  const ensurePages = (n: any) => {
    if (!n.journal.pages?.length) {
      const d = [...(n.journal.entries || [])].reverse()
        .map((e: any) => ({ id: e.id, date: e.date, time: e.time, title: "", text: e.text, prompt: e.prompt }));
      n.journal.pages = d.length ? d : [{ id: uid(), date: s.indiaToday, time: indiaTimeLabel(), title: "", text: "" }];
    }
    return n.journal.pages;
  };
  const editPage = (id: string, patch: any) => up((n: any) => {
    const list = ensurePages(n);
    const page = list.find((x: any) => x.id === id) || (list.length === 1 ? list[0] : undefined);
    if (page) Object.assign(page, patch);
  });

  const goTo = (target: number) => {
    const t = Math.max(0, Math.min(align(target), maxIdx));
    if (flip || t === cur) { setIdx(t); return; }
    const dir = t > cur ? 1 : -1;
    const turning = dir > 0 ? pages[Math.min(cur + step - 1, pages.length - 1)] : pages[cur];
    setFlip({ dir, title: turning?.title || "", text: turning?.text || "", date: turning?.date });
    later(() => setIdx(t), 440);
    later(() => setFlip(null), 900);
  };
  const addPage = () => {
    if (flip) return;
    const id = uid();
    up((n: any) => { ensurePages(n).push({ id, date: s.indiaToday, time: indiaTimeLabel(), title: "", text: "" }); });
    const target = align(pages.length); // the new last page
    if (target === cur) { setIdx(target); return; }
    setFlip({ dir: 1, title: "", text: "", date: s.indiaToday });
    later(() => setIdx(target), 440);
    later(() => setFlip(null), 900);
  };
  const removePage = (id: string) => {
    up((n: any) => { n.journal.pages = ensurePages(n).filter((x: any) => x.id !== id); });
    setConfirmRemove(null);
    setIdx((i) => Math.max(0, Math.min(i, pages.length - 2)));
  };
  const openDiary = () => {
    if (phase !== "closed") return;
    setPhase("opening");
    later(() => setPhase("open"), 960);
  };

  const pageDates = new Set(pages.filter((x: any) => x.text.trim()).map((x: any) => x.date));
  const matches = pages.map((page: any, i: number) => ({ page, i }))
    .filter(({ page }: any) => !search.trim() ||
      (page.title + " " + page.text).toLowerCase().includes(search.toLowerCase()));

  const renderPage = (page: any, i: number, side: "left" | "right" | "single") => (
    <div key={page.id}
      className={`diary-paper relative flex-1 min-w-0 flex flex-col px-5 pt-5 pb-4 sm:px-7 sm:pt-6
        ${side === "left" ? "rounded-l-[10px] shadow-[inset_-22px_0_28px_-18px_#4A102266]" : ""}
        ${side === "right" ? "rounded-r-[10px] shadow-[inset_22px_0_28px_-18px_#4A102266]" : ""}
        ${side === "single" ? "rounded-[10px] shadow-[inset_18px_0_24px_-16px_#4A102266]" : ""}`}>
      <img src={manuscriptUrl} alt="" aria-hidden
        className="absolute inset-0 w-full h-full object-cover opacity-[.13] pointer-events-none" />
      <div className="relative flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <input type="date" value={page.date} aria-label={`Date of page ${i + 1}`}
            className="bg-transparent font-display italic text-[1.05rem] text-[#79263B] outline-none w-[9.5rem] max-w-full"
            onChange={(e) => e.target.value && editPage(page.id, { date: e.target.value })} />
          <p className="text-[.62rem] uppercase tracking-[.22em] text-[#896A43]">
            {page.date ? parseKey(page.date).toLocaleDateString("en-GB", { weekday: "long" }) : ""}
            {page.time ? ` · ${page.time} IST` : ""}
          </p>
        </div>
        <Lotus size={30} className="flex-none opacity-80" />
        {pages.length > 1 && (confirmRemove === page.id ? (
          <button className="chip !py-1 !px-2.5 !text-[.68rem] flex-none" onClick={() => removePage(page.id)}>
            Remove page?</button>
        ) : (
          <button className="opacity-40 hover:opacity-100 flex-none mt-1" aria-label={`Remove page ${i + 1}`}
            onClick={() => setConfirmRemove(page.id)}><Trash2 size={15} /></button>
        ))}
      </div>
      {page.prompt && <p className="relative font-display italic text-[1.05rem] text-[#896A43] mt-2">{page.prompt}</p>}
      <input value={page.title} placeholder="Dear diary…" aria-label={`Heading of page ${i + 1}`}
        className="relative bg-transparent font-hand font-semibold text-[1.9rem] leading-tight text-[#65172B] placeholder:text-[#B66E7688] outline-none mt-1 w-full [overflow-wrap:anywhere]"
        onChange={(e) => editPage(page.id, { title: e.target.value })} />
      <textarea value={page.text} aria-label={`Write on page ${i + 1}`}
        placeholder={"Write here, the way you would in ink…"}
        className="diary-lines relative flex-1 w-full resize-none bg-transparent font-hand text-[1.5rem] text-[#3D1220] placeholder:text-[#7A5A5288] mt-1 pr-1"
        onChange={(e) => editPage(page.id, { text: e.target.value })} />
      <div className="relative flex items-end justify-between pt-1">
        <span className="font-display italic text-sm text-[#896A43]">— {i + 1} —</span>
        <Feather size={16} className="text-[#B58A45] opacity-70" aria-hidden />
      </div>
      {side !== "left" && cur + step < pages.length && (
        <button aria-label="Turn to the next page" onClick={() => goTo(cur + step)}
          className="diary-corner absolute bottom-0 right-0 z-20 rounded-br-[10px]"
          style={{ width: 42, height: 42 }} />
      )}
      {side !== "right" && cur > 0 && (
        <button aria-label="Turn back a page" onClick={() => goTo(cur - step)}
          className="diary-corner diary-corner-left absolute bottom-0 left-0 z-20 rounded-bl-[10px]"
          style={{ width: 42, height: 42 }} />
      )}
    </div>
  );

  const visible = narrow ? [cur] : [cur, cur + 1];

  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Journal</h1>
      <p className="italic mt-2 text-[.95rem]">Your diary, kept like the paper one — open it, turn the page, write.</p>

      <Card title="Today's question" icon={Sparkles} className="mt-5">
        <p className="font-display italic text-2xl leading-snug">
          {PROMPTS[(p.journal.promptIdx || 0) % PROMPTS.length]}</p>
        <div className="flex gap-2 mt-3 flex-wrap">
          <button className="btn" onClick={() => {
            const prompt = PROMPTS[(p.journal.promptIdx || 0) % PROMPTS.length];
            up((n: any) => {
              ensurePages(n).push({ id: uid(), date: s.indiaToday, time: indiaTimeLabel(), title: "", text: "", prompt });
            });
            setPhase("open");
            setIdx(pages.length);
          }}><PenLine size={15} />Write freely</button>
          <button className="btn btn-ghost" onClick={() => up((n: any) => {
            let next = Math.floor(Math.random() * PROMPTS.length);
            if (next === (n.journal.promptIdx || 0)) next = (next + 1) % PROMPTS.length;
            n.journal.promptIdx = next;
          })}><RotateCcw size={14} />Another question</button>
          <span className="small italic self-center">{pages.length} {pages.length === 1 ? "entry" : "entries"} in the diary</span>
        </div>
      </Card>

      {phase !== "open" ? (
        <div className="diary-scene mt-8 flex flex-col items-center">
          <div className="relative w-[min(88vw,400px)]">
            <span className="diary-edges absolute top-2 bottom-2 -right-2 w-3 rounded-r-md" aria-hidden />
            <div className={`diary-cover velvet gold-frame relative rounded-l-[10px] rounded-r-[22px] aspect-[3/4] overflow-hidden shadow-[24px_34px_50px_-20px_#380B1A99] ${phase === "opening" ? "diary-cover-opening" : ""}`}>
              <img src={p.journal.cover && s.imgUrls[p.journal.cover] ? s.imgUrls[p.journal.cover] : palaceUrl} alt="" aria-hidden
                className={`absolute inset-0 w-full h-full object-cover ${p.journal.cover ? "opacity-60" : "opacity-45"}`} />
              <div className="absolute inset-0 bg-gradient-to-b from-[#380B1A66] via-transparent to-[#380B1ACC]" aria-hidden />
              <span className="absolute inset-3 border border-[#D9B87888] rounded-l-[6px] rounded-r-[16px] pointer-events-none" aria-hidden />
              <span className="absolute inset-5 border border-[#D9B87844] rounded-l-[4px] rounded-r-[12px] pointer-events-none" aria-hidden />
              <span className="absolute left-0 top-0 bottom-0 w-[14px] bg-gradient-to-r from-[#2A0A16] via-[#79263B] to-transparent" aria-hidden />
              <div className="relative h-full flex flex-col items-center justify-center text-center px-8 py-10">
                <Lotus size={86} className="anim-sway" />
                <p className="font-display font-semibold text-[clamp(2.4rem,9vw,3.4rem)] leading-none mt-4">My Diary</p>
                <p className="font-display italic text-xl text-[#E8D5B0] mt-2">
                  {p.name ? `${p.name} · ` : ""}2027</p>
                <span className="intro-line !mt-5" style={{ animation: "none", transform: "none" }} aria-hidden />
                <p className="small italic mt-4">{pages.length} {pages.length === 1 ? "page" : "pages"} inside</p>
              </div>
              <span className="diary-ribbon absolute top-0 right-9 w-7 h-28 z-10" aria-hidden />
            </div>
          </div>
          <button className="btn btn-gold mt-7 !px-7 !py-3 !text-base" onClick={openDiary}
            disabled={phase === "opening"}>
            <BookOpen size={17} />{phase === "opening" ? "Opening…" : "Open the diary"}
          </button>
          <div className="flex gap-2 mt-3 flex-wrap justify-center">
            <button className="btn btn-ghost" onClick={() => s.pickPhoto((key: string) =>
              up((n: any) => { n.journal.cover = key; }))}>
              <Camera size={15} />{p.journal.cover ? "Change cover photo" : "Add a cover photo"}</button>
            {p.journal.cover && (
              <button className="btn btn-ghost" onClick={() => up((n: any) => { n.journal.cover = null; })}>
                Original cover</button>
            )}
          </div>
          {s.uploading && <p className="small italic mt-2">Placing your cover photo…</p>}
          {s.uploadError && <p className="mt-2 text-sm text-[#79263B] font-bold">{s.uploadError}</p>}
        </div>
      ) : (
        <>
          <div className="diary-scene mt-7">
            <div className="diary-book-in relative max-w-5xl mx-auto">
              <span className="diary-edges absolute top-3 bottom-3 -left-1.5 w-2.5 rounded-l-md" aria-hidden />
              <span className="diary-edges absolute top-3 bottom-3 -right-1.5 w-2.5 rounded-r-md" aria-hidden />
              <div className="velvet rounded-[16px] p-2 sm:p-3 shadow-[0_34px_60px_-24px_#380B1Acc] relative">
                <div className="relative flex h-[540px] sm:h-[600px]">
                  {visible.map((i) => pages[i]
                    ? renderPage(pages[i], i, narrow ? "single" : i === cur ? "left" : "right")
                    : (
                      <div key="endpaper"
                        className="diary-paper relative flex-1 min-w-0 rounded-r-[10px] shadow-[inset_22px_0_28px_-18px_#4A102266] flex flex-col items-center justify-center text-center px-6">
                        <div className="absolute inset-0 jali opacity-60" aria-hidden />
                        <Lotus size={72} className="relative anim-sway" />
                        <p className="relative font-hand font-semibold text-3xl text-[#65172B] mt-3">the next page is yours…</p>
                        <button className="btn btn-gold relative mt-4" onClick={addPage}>
                          <Plus size={15} />Add a page</button>
                      </div>
                    ))}
                  {!narrow && (
                    <span className="absolute left-1/2 top-0 bottom-0 w-[26px] -translate-x-1/2 z-10 pointer-events-none bg-gradient-to-r from-transparent via-[#4A102238] to-transparent" aria-hidden />
                  )}
                  <span className="diary-ribbon absolute top-0 right-10 sm:right-14 w-6 h-24 z-20 pointer-events-none" aria-hidden />
                  {flip && (
                    <div aria-hidden
                      className={`diary-leaf absolute top-0 bottom-0 z-30 ${flip.dir > 0 ? "diary-flip-next" : "diary-flip-prev"}`}
                      style={flip.dir > 0
                        ? { left: narrow ? 0 : "50%", width: narrow ? "100%" : "50%", transformOrigin: "left center" }
                        : { left: 0, width: narrow ? "100%" : "50%", transformOrigin: "right center" }}>
                      <div className={`diary-face diary-paper px-6 py-6 ${flip.dir > 0 ? "rounded-r-[10px] shadow-[inset_22px_0_28px_-18px_#4A102266]" : "rounded-l-[10px] shadow-[inset_-22px_0_28px_-18px_#4A102266]"}`}>
                        {flip.date && <p className="font-display italic text-[#79263B]">{fmtDay(flip.date)}</p>}
                        {flip.title && <p className="font-hand font-semibold text-3xl text-[#65172B] mt-1">{flip.title}</p>}
                        <p className="font-hand text-[1.5rem] leading-[2.05rem] mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{flip.text}</p>
                      </div>
                      <div className={`diary-face diary-face-back diary-paper flex flex-col items-center justify-center ${flip.dir > 0 ? "rounded-l-[10px]" : "rounded-r-[10px]"}`}>
                        <div className="absolute inset-0 jali opacity-50" aria-hidden />
                        <Lotus size={64} className="relative opacity-80" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-5 flex-wrap">
            <button className="btn btn-ghost" disabled={cur === 0 || !!flip} onClick={() => goTo(cur - step)}>
              <ChevronLeft size={15} />Previous page</button>
            <span className="font-display italic text-lg px-1">
              {narrow || cur + 1 >= pages.length
                ? `Page ${cur + 1} of ${pages.length}`
                : `Pages ${cur + 1}–${cur + 2} of ${pages.length}`}
            </span>
            <button className="btn btn-ghost" disabled={cur + step >= pages.length || !!flip}
              onClick={() => goTo(cur + step)}>
              Next page<ChevronRight size={15} /></button>
            <button className="btn btn-gold" onClick={addPage}><Plus size={15} />Add a page</button>
            <button className="btn btn-ghost" onClick={() => setPhase("closed")}>
              <BookOpen size={15} />Close the diary</button>
          </div>
          <p className="small italic text-center mt-2">
            Write straight on the page — it saves as you write. Fold the corner to turn.</p>

          <div className="grid gap-5 mt-7 lg:grid-cols-[1fr_340px] items-start">
            <Card title="Find a page" icon={Search}>
              <input className="inp" value={search} placeholder="Search your diary…"
                aria-label="Search your diary" onChange={(e) => setSearch(e.target.value)} />
              <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
                {matches.map(({ page, i }: any) => (
                  <button key={page.id} onClick={() => goTo(i)}
                    className={`chip flex-none ${i >= cur && i < cur + step ? "chip-on" : ""}`}>
                    {i + 1} · {page.date ? fmtShort(page.date) : "undated"}
                    {page.title ? ` · ${page.title.slice(0, 18)}` : page.text.trim() ? "" : " · blank"}
                  </button>
                ))}
                {matches.length === 0 && <p className="small italic">No page matches.</p>}
              </div>
            </Card>
            <Card title="Your year in pixels" icon={Sparkles}>
              <div className="flex flex-wrap gap-[3px]">
                {Array.from({ length: Math.round((parseKey(`${parseKey(s.indiaToday).getFullYear() + 1}-01-01`).getTime() - parseKey(`${parseKey(s.indiaToday).getFullYear()}-01-01`).getTime()) / 86400000) }).map((_, i) => {
                  const d = addDays(`${parseKey(s.indiaToday).getFullYear()}-01-01`, i);
                  const has = pageDates.has(d);
                  const mood = (p.checkins || {})[d]?.mood;
                  const moodColor: Record<string, string> = {
                    radiant: "#E9C87E", calm: "#27676A", tender: "#E88CA5", bold: "#C94F73",
                    dreamy: "#B66E76", grounded: "#45513A", joyful: "#B76E55", quiet: "#896A43",
                  };
                  return <span key={d} title={`${fmtShort(d)}${mood ? ` · ${mood}` : ""}${has ? " · written" : ""}`}
                    className="cell-pop w-3 h-3 rounded-[3px] border border-[#B58A4540]"
                    style={{ background: mood ? moodColor[mood] : has ? "#79263B" : d === s.indiaToday ? "#D9B878" : "transparent", ["--d" as any]: `${Math.min(i * 3, 1000)}ms` }} />;
                })}
              </div>
              <p className="small mt-3">{pageDates.size} days written in burgundy, coloured by your daily check-in mood where you checked in. The gold square is today.</p>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Letter Jar ---------- */
const STICKERS: any[] = [
  { id: "lotus", label: "Lotus", icon: Flower2, color: "#C94F73" },
  { id: "marigold", label: "Marigold", icon: Sun, color: "#C97A16" },
  { id: "diya", label: "Diya", icon: Flame, color: "#B76E55" },
  { id: "peacock", label: "Peacock feather", icon: Feather, color: "#27676A" },
  { id: "jhumka", label: "Jhumka", icon: Gem, color: "#896A43" },
  { id: "crown", label: "Crown", icon: Crown, color: "#B58A45" },
  { id: "heart", label: "Heart", icon: Heart, color: "#A63A4A" },
  { id: "star", label: "Star", icon: Star, color: "#B58A45" },
  { id: "moon", label: "Moon", icon: Moon, color: "#65172B" },
  { id: "coffee", label: "Chai cup", icon: Coffee, color: "#7A4A2B" },
  { id: "stamp", label: "Daak stamp", icon: Mail, color: "#A63A4A" },
  { id: "sparkle", label: "Sparkles", icon: Sparkles, color: "#C94F73" },
];
const PAPERS = [
  { id: "lace", label: "Lace & clipboard" },
  { id: "burlap", label: "Burlap & washi" },
  { id: "daak", label: "Daak airmail" },
];
function StickerBadge({ id, i = 0, size = 40 }: any) {
  const st = STICKERS.find((x) => x.id === id);
  if (!st) return null;
  if (id === "lotus") return (
    <span className="inline-flex items-center justify-center rounded-full bg-[#FFF8E8] border-2 border-dashed border-[#E88CA5] shadow flex-none"
      style={{ width: size, height: size, transform: `rotate(${i % 2 ? 8 : -8}deg)` }} title={st.label}>
      <Lotus size={size * 0.72} />
    </span>
  );
  const Icon = st.icon;
  return (
    <span className="inline-flex items-center justify-center rounded-full bg-[#FFF8E8] border-2 border-dashed shadow flex-none"
      style={{ width: size, height: size, borderColor: st.color, color: st.color, transform: `rotate(${i % 2 ? 8 : -8}deg)` }}
      title={st.label}>
      <Icon size={size * 0.52} fill={id === "heart" || id === "star" ? st.color : "none"} />
    </span>
  );
}
function letterPhotoUrl(letter: any, imgUrls: any) {
  if (!letter?.photo) return "";
  if (letter.photo === "art:palace") return palaceUrl;
  if (letter.photo === "art:jewellery") return jewelleryUrl;
  if (letter.photo === "art:manuscript") return manuscriptUrl;
  return imgUrls[letter.photo] || "";
}
function LetterPaper({ letter, imgUrls, full = false }: any) {
  const photo = letterPhotoUrl(letter, imgUrls);
  const body = full ? letter.body : (letter.body || "").split("\n").filter(Boolean).slice(0, 3).join("\n");
  const inner = (
    <div className="relative text-[#3D1220]">
      {letter.paper === "lace" && (
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center" aria-hidden>
          <span className="w-9 h-4 rounded-t-full border-[3px] border-b-0 border-[#B58A45]" />
          <span className="w-16 h-5 rounded-md bg-gradient-to-b from-[#E9C87E] to-[#B58A45] shadow flex items-center justify-center">
            <Lotus size={18} color="#65172B" /></span>
        </span>
      )}
      {letter.paper === "burlap" && <span className="washi absolute -top-4 -right-3 w-24 h-7 rotate-[24deg] z-10" aria-hidden />}
      {letter.paper === "daak" && (
        <span className="absolute top-0 right-0 w-14 h-16 bg-[#FFF8E8] border-2 border-dashed border-[#B58A45] flex flex-col items-center justify-center rotate-2" aria-hidden>
          <Lotus size={30} /><span className="text-[.55rem] font-bold tracking-widest text-[#A63A4A]">DAAK · 2027</span>
        </span>
      )}
      <div className="flex flex-wrap gap-x-6 gap-y-1 pr-14">
        <p className="font-display italic text-lg">To: <span className="[overflow-wrap:anywhere]">{letter.to || "…"}</span></p>
        <p className="font-display italic text-lg">From: <span className="[overflow-wrap:anywhere]">{letter.from || "…"}</span></p>
      </div>
      <p className="small">{letter.date ? fmtDay(letter.date) : ""}{letter.time ? ` · ${letter.time} IST` : ""}</p>
      <p className={`font-display text-[1.12rem] leading-relaxed mt-3 whitespace-pre-line [overflow-wrap:anywhere] ${full ? "" : "line-clamp-6"}`}>
        {body || "Your words will appear here…"}</p>
      {!full && (letter.body || "").length > 220 && <p className="small italic mt-1">Tap to read the whole letter…</p>}
      <div className="flex items-end justify-between gap-3 mt-4 flex-wrap">
        <div className="flex gap-1.5 flex-wrap">
          {(letter.stickers || []).map((id: string, i: number) => <StickerBadge key={id} id={id} i={i} size={38} />)}
        </div>
        <span className="wax-seal w-14 h-14 rounded-full flex items-center justify-center flex-none -rotate-6" aria-hidden>
          <Feather size={22} className="text-[#E9C87E]" />
        </span>
      </div>
      {photo && (
        <figure className="mt-4 ml-auto w-44 max-w-full bg-white p-2 pb-2.5 shadow-lg rotate-2">
          <img src={photo} alt={letter.caption || `Photo tucked into the letter to ${letter.to}`}
            className="w-full aspect-[4/5] object-cover" />
          <figcaption className="font-display italic text-center text-[1.02rem] leading-tight pt-1.5 [overflow-wrap:anywhere]">
            {letter.caption || "tucked inside ♡"}</figcaption>
        </figure>
      )}
    </div>
  );
  if (letter.paper === "lace") return (
    <div className="lace rounded-[14px] p-3 pt-7 shadow-xl">
      <div className="rounded-[10px] bg-gradient-to-b from-[#FFF6E2] to-[#F1E4CC] px-5 pb-5 pt-6">{inner}</div>
    </div>
  );
  if (letter.paper === "burlap") return (
    <div className="burlap rounded-[10px] p-2.5 shadow-xl relative overflow-hidden">
      <span className="gingham absolute right-0 top-0 bottom-0 w-5 opacity-80" aria-hidden />
      <div className="relative rounded-[6px] bg-gradient-to-b from-[#FFF9EC] to-[#F6EFDF] px-5 py-6 mr-4">{inner}</div>
    </div>
  );
  return <div className="airmail rounded-[8px] px-5 py-6 shadow-xl relative overflow-hidden">
    <span className="absolute -bottom-4 right-2 font-display font-bold text-[5.5rem] leading-none text-[#A63A4A14] pointer-events-none" aria-hidden>Daak</span>
    {inner}
  </div>;
}
function FallingEnvelope({ title, className = "", style }: any) {
  return (
    <span className={`absolute z-20 pointer-events-none ${className}`} style={style} aria-hidden>
      <span className="flex items-center gap-2 rounded-md bg-[#FFF6E2] border border-[#B58A45] shadow-xl px-3 py-2 -rotate-3">
        <Mail size={17} className="text-[#A63A4A] flex-none" />
        <span className="font-display italic text-[#3D1220] whitespace-nowrap">To: {title || "you"}</span>
        <Lotus size={20} />
      </span>
    </span>
  );
}
function LetterJar({ s }: any) {
  const { p, up } = s;
  const letters = p.letters || [];
  const blank = { to: "", from: p.name || "", date: s.indiaToday, body: "", paper: "lace", stickers: ["lotus"], photo: null, caption: "" };
  const [draft, setDraft] = useState<any>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [falling, setFalling] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const open = letters.find((l: any) => l.id === openId);
  const sandukCustom = p.sandukPhoto ? s.imgUrls[p.sandukPhoto] : "";
  const set = (patch: any) => setDraft((d: any) => ({ ...d, ...patch }));
  const toggleSticker = (id: string) => set({
    stickers: draft.stickers.includes(id) ? draft.stickers.filter((x: string) => x !== id) : [...draft.stickers, id],
  });
  const dropIntoSanduk = () => {
    if (!draft.to.trim() || !draft.body.trim()) { setMsg("Give your letter a name to go to, and a few words."); return; }
    const letter = { ...draft, id: editingId || uid(), to: draft.to.trim(), from: draft.from.trim(), body: draft.body.trim(),
      date: draft.date || indiaTodayKey(), time: indiaTimeLabel() };
    setMsg("");
    setFalling(letter.to);
    document.getElementById("sanduk-box")?.scrollIntoView({ behavior: "smooth", block: "center" });
    // The letter is kept straight away; only the falling envelope
    // takes its time, so closing the page mid-fall loses nothing.
    up((n: any) => {
      n.letters = editingId
        ? (n.letters || []).map((l: any) => (l.id === editingId ? letter : l))
        : [letter, ...(n.letters || [])];
    });
    setEditingId(null);
    setDraft({ ...blank, from: p.name || "" });
    setMsg(`Sealed and tucked into the sanduk for ${letter.to}.`);
    setTimeout(() => setFalling(null), 2300);
  };
  return (
    <div>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.6rem)] font-semibold leading-none">Letter Jar</h1>
      <p className="italic mt-2 max-w-2xl text-[.95rem] leading-relaxed">
        Write a letter, dress it with stickers and a photo, then watch it fall into the sanduk — kept with the brocades until you open it again.
      </p>

      {/* Sanduk hero */}
      <div id="sanduk-hero" className="woven gold-frame rounded-[24px] mt-6 relative overflow-hidden anim-fadeUp">
        <div className="absolute inset-0 jali opacity-40" aria-hidden />
        <Lotus size={120} className="absolute -bottom-4 -left-3 opacity-70 anim-sway" />
        <Lotus size={84} color="#E88CA5" className="absolute top-4 right-[38%] opacity-60 anim-sway hidden md:block" />
        <div className="relative grid md:grid-cols-[1fr_300px] items-center">
          <div className="relative px-5 pt-10 pb-4 sm:px-9">
            <p className="font-display text-5xl text-[#E9C87E] leading-none">Sanduk</p>
            <p className="font-display italic text-2xl mt-1">the letter sanduk</p>
            <p className="small mt-2 max-w-sm">
              {letters.length === 0 ? "Empty for now — your first letter is waiting to fall in."
                : `${letters.length} ${letters.length === 1 ? "letter" : "letters"} folded in among the silks.`}
            </p>
            <div className="mt-2 max-w-[520px]">
              <Sanduk letters={letters} falling={falling} photo={sandukCustom} onRead={setOpenId} />
            </div>
            <div className="flex gap-2 mt-3 flex-wrap">
              <button className="btn btn-ghost" onClick={() => s.pickPhoto((key: string) =>
                up((n: any) => { n.sandukPhoto = key; }))}>
                <Camera size={15} />{p.sandukPhoto ? "Change sanduk photo" : "Add your sanduk photo"}</button>
              {p.sandukPhoto && (
                <button className="btn btn-ghost" onClick={() => up((n: any) => { n.sandukPhoto = null; })}>
                  Original sanduk</button>
              )}
            </div>
            {s.uploading && <p className="small italic mt-2">Placing your sanduk photo…</p>}
            {s.uploadError && <p className="mt-2 text-sm font-bold text-[#E88CA5]">{s.uploadError}</p>}
            {msg && <p className="small italic mt-1" role="status">{msg}</p>}
          </div>
          <div className="relative hidden md:block self-stretch">
            <img src={daakUrl} alt="Vintage Indian post box with envelopes, bougainvillea, a postman satchel and a twine-tied bundle of letters"
              className="absolute inset-0 w-full h-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-r from-[#4A1022] via-transparent to-transparent" aria-hidden />
            <span className="absolute bottom-4 right-4 font-display font-bold text-6xl text-[#F6EFDF] drop-shadow-[0_2px_10px_#380B1A]">Daak</span>
          </div>
        </div>
      </div>

      {/* Write + preview */}
      <div className="grid gap-6 mt-8 lg:grid-cols-2 items-start">
        <Card title={editingId ? "Rewrite the letter" : "Write a letter"} icon={PenLine}>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="small">To</span>
              <input className="inp mt-1" value={draft.to} placeholder="Who is it for?" aria-label="Letter to"
                onChange={(e) => set({ to: e.target.value })} /></label>
            <label className="block"><span className="small">From</span>
              <input className="inp mt-1" value={draft.from} placeholder="Your name" aria-label="Letter from"
                onChange={(e) => set({ from: e.target.value })} /></label>
          </div>
          <label className="block mt-3"><span className="small">Date</span>
            <input type="date" className="inp mt-1 max-w-[180px]" value={draft.date} aria-label="Letter date"
              onChange={(e) => set({ date: e.target.value })} /></label>
          <label className="block mt-3"><span className="small">Your letter</span>
            <textarea className="inp mt-1 font-display !text-lg leading-relaxed" rows={7} value={draft.body}
              placeholder={"Dear…\n\nWrite it the way you would say it, slowly."} aria-label="Letter body"
              onChange={(e) => set({ body: e.target.value })} /></label>

          <p className="small mt-4 mb-2">Paper</p>
          <div className="flex gap-2 flex-wrap">
            {PAPERS.map((paper) => (
              <button key={paper.id} className={`chip ${draft.paper === paper.id ? "chip-on" : ""}`}
                aria-pressed={draft.paper === paper.id} onClick={() => set({ paper: paper.id })}>{paper.label}</button>
            ))}
          </div>

          <p className="small mt-4 mb-2">Stickers — tap to stick them on</p>
          <div className="flex gap-2 flex-wrap">
            {STICKERS.map((st, i) => {
              const on = draft.stickers.includes(st.id);
              return (
                <button key={st.id} aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${st.label} sticker`}
                  className={`rounded-full transition ${on ? "ring-2 ring-[#B58A45] scale-110" : "opacity-55 hover:opacity-100"}`}
                  onClick={() => toggleSticker(st.id)}>
                  <StickerBadge id={st.id} i={i} size={42} />
                </button>
              );
            })}
          </div>

          <p className="small mt-4 mb-2">A photo, tucked inside</p>
          <div className="flex gap-2 flex-wrap items-center">
            <button className="btn btn-ghost" onClick={() => s.pickPhoto((key: string) => set({ photo: key }))}>
              <Camera size={15} />{draft.photo ? "Change photo" : "Add a photo"}</button>
            {draft.photo && (
              <button className="btn btn-ghost" onClick={() => set({ photo: null, caption: "" })}>
                <X size={14} />Remove photo</button>
            )}
            {s.uploading && <span className="small italic">Tucking your photo in…</span>}
          </div>
          {draft.photo && (
            <input className="inp mt-2" value={draft.caption} placeholder="Caption for the polaroid…" aria-label="Photo caption"
              onChange={(e) => set({ caption: e.target.value })} />
          )}
          {s.uploadError && <p className="mt-2 text-sm text-[#79263B] font-bold">{s.uploadError}</p>}

          <div className="flex gap-2 mt-5 flex-wrap">
            <button className="btn" disabled={!!falling} onClick={dropIntoSanduk}>
              <Send size={15} />{falling ? "Falling into the sanduk…" : editingId ? "Seal it back into the sanduk" : "Drop it into the sanduk"}</button>
            {editingId && (
              <button className="btn btn-ghost" onClick={() => { setEditingId(null); setDraft({ ...blank, from: p.name || "" }); }}>
                Cancel rewrite</button>
            )}
          </div>
        </Card>

        <div className="relative">
          <div className="woven rounded-[22px] p-5 sm:p-7 relative overflow-hidden">
            <span className="font-display italic text-4xl text-[#F1E4CC] absolute top-3 right-5 rotate-3" aria-hidden>love,</span>
            <Coffee size={30} className="absolute bottom-4 left-5 text-[#E8D5B0] opacity-70" aria-hidden />
            <Lotus size={64} color="#E88CA5" className="absolute -bottom-2 right-4 anim-sway" />
            <div className="relative max-w-md mx-auto">
              <LetterPaper letter={draft} imgUrls={s.imgUrls} />
            </div>
          </div>
          <p className="small italic text-center mt-2">As it will look, folded into the sanduk.</p>
        </div>
      </div>

      {/* Inside the sanduk */}
      <div className="flex items-end justify-between gap-3 mt-10 flex-wrap">
        <h2 className="font-display text-[clamp(1.8rem,5vw,2.6rem)] font-semibold leading-none flex items-center gap-2">
          <Archive size={24} className="text-[#B58A45]" />Inside the sanduk
        </h2>
        <p className="small italic">Tap a letter to unfold it.</p>
      </div>
      <Divider />
      {letters.length === 0 ? (
        <p className="small italic text-center py-8">The sanduk is empty — write the first letter above.</p>
      ) : (
        <div className="grid gap-6 mt-4 sm:grid-cols-2 xl:grid-cols-3 items-start">
          {letters.map((letter: any, i: number) => (
            <button key={letter.id} onClick={() => setOpenId(letter.id)}
              aria-label={`Open the letter to ${letter.to}`}
              className="text-left transition hover:-translate-y-1.5 hover:rotate-0 anim-fadeUp"
              style={{ transform: `rotate(${i % 3 === 0 ? -1.2 : i % 3 === 1 ? 1 : -0.4}deg)` }}>
              <LetterPaper letter={letter} imgUrls={s.imgUrls} />
            </button>
          ))}
        </div>
      )}

      {open && (
        <Overlay onClose={() => setOpenId(null)} label={`Letter to ${open.to}`}>
          <div className="woven -m-6 mb-0 p-5 sm:p-6 rounded-t-[22px]">
            <LetterPaper letter={open} imgUrls={s.imgUrls} full />
          </div>
          <div className="flex gap-2 mt-5 flex-wrap">
            <button className="btn btn-ghost" onClick={() => s.pickPhoto((key: string) =>
              up((n: any) => { const l = (n.letters || []).find((x: any) => x.id === open.id); if (l) l.photo = key; }))}>
              <Camera size={14} />{open.photo ? "Change photo" : "Add a photo"}</button>
            <button className="btn btn-ghost" onClick={() => {
              setDraft({ ...open }); setEditingId(open.id); setOpenId(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}><PenLine size={14} />Rewrite</button>
            <button className="btn btn-ghost" onClick={() => {
              up((n: any) => { n.letters = (n.letters || []).filter((x: any) => x.id !== open.id); });
              setOpenId(null); setMsg(`The letter to ${open.to} was taken out of the sanduk.`);
            }}><Trash2 size={14} />Remove</button>
            <button className="btn" onClick={() => setOpenId(null)}>Fold it away</button>
          </div>
          {s.uploading && <p className="small italic mt-2">Tucking your photo in…</p>}
          {s.uploadError && <p className="mt-2 text-sm text-[#79263B] font-bold">{s.uploadError}</p>}
        </Overlay>
      )}
    </div>
  );
}

/* ---------- overlays ---------- */
function Overlay({ children, onClose, label }: any) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2A0A16B8] pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"
      role="dialog" aria-label={label}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="min-h-full flex items-center justify-center">
        <div className="parchment gold-frame rounded-[22px] w-full max-w-lg p-6 relative anim-pop">
          <button className="absolute top-3 right-3 w-9 h-9 rounded-full border border-[#B58A4566] flex items-center justify-center"
            aria-label="Close" onClick={onClose}><X size={17} /></button>
          {children}
        </div>
      </div>
    </div>
  );
}
function WallpaperModal({ p, imgUrls, onClose }: any) {
  const [format, setFormat] = useState<"phone" | "desktop">("phone");
  const [making, setMaking] = useState(false);
  const affirmation = p.vision.affirmations?.[p.vision.board] || AFFIRMATIONS[p.vision.board];
  // The download uses the same picture the preview shows: the first
  // photo on this board, else any board's, else the palace.
  const boardKey = (p.vision.frames[p.vision.board] || []).find(Boolean);
  const anyKey = Object.values(p.vision.frames || {}).flat().find(Boolean) as string | undefined;
  const photoUrl = (boardKey && imgUrls?.[boardKey]) || (anyKey && imgUrls?.[anyKey]) || palaceUrl;
  const download = async () => {
    const [w, h] = format === "phone" ? [1080, 1920] : [1920, 1080];
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    setMaking(true);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#79263B"); grad.addColorStop(0.55, "#4A1022"); grad.addColorStop(1, "#380B1A");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("picture"));
        img.src = photoUrl;
      });
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.globalAlpha = 0.45;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(56,11,26,.45)"; ctx.fillRect(0, 0, w, h);
    } catch { /* the velvet gradient alone still makes a wallpaper */ }
    ctx.strokeStyle = "#B58A45"; ctx.lineWidth = 6; ctx.strokeRect(48, 48, w - 96, h - 96);
    ctx.strokeStyle = "#D9B87888"; ctx.lineWidth = 2; ctx.strokeRect(72, 72, w - 144, h - 144);
    ctx.fillStyle = "#C94F73";
    for (let i = 0; i < 9; i++) {
      const x = (i * 197) % w, y = h - 140 - (i % 3) * 60;
      ctx.beginPath(); ctx.ellipse(x, y, 70, 34, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Wrap long words and affirmations instead of running off the edge.
    const wrap = (text: string, maxWidth: number) => {
      const lines: string[] = [];
      let line = "";
      text.split(/\s+/).filter(Boolean).forEach((word) => {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
        else line = next;
      });
      if (line) lines.push(line);
      return lines.length ? lines : [text];
    };
    ctx.textAlign = "center"; ctx.fillStyle = "#F6EFDF";
    ctx.font = `italic 600 ${format === "phone" ? 120 : 110}px Georgia, serif`;
    const wordLines = wrap(p.word || "Expansion", w - 220);
    wordLines.forEach((line, i) =>
      ctx.fillText(line, w / 2, h / 2 - 40 - (wordLines.length - 1 - i) * 128));
    ctx.font = `italic ${format === "phone" ? 52 : 46}px Georgia, serif`;
    ctx.fillStyle = "#E8D5B0";
    const affLines = wrap(affirmation, w - 260);
    affLines.forEach((line, i) => ctx.fillText(line, w / 2, h / 2 + 60 + i * 64));
    ctx.font = `${format === "phone" ? 44 : 40}px Georgia, serif`;
    ctx.fillStyle = "#D9B878";
    ctx.fillText("2027", w / 2, h / 2 + 150 + (affLines.length - 1) * 64);
    canvas.toBlob((blob) => {
      setMaking(false);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `2027-wallpaper-${format}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, "image/png");
  };
  return (
    <Overlay onClose={onClose} label="Make a wallpaper">
      <h2 className="font-display text-3xl font-semibold">Make a wallpaper</h2>
      <div className="flex gap-2 mt-4">
        {(["phone", "desktop"] as const).map((f) => (
          <button key={f} className={`chip capitalize ${format === f ? "chip-on" : ""}`}
            onClick={() => setFormat(f)}>{f}</button>
        ))}
      </div>
      <div className={`velvet gold-frame rounded-2xl mt-4 mx-auto relative overflow-hidden flex flex-col items-center justify-center text-center p-6 ${format === "phone" ? "w-52 aspect-[9/16]" : "w-full aspect-video"}`}>
        <img src={photoUrl} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="relative">
          <Lotus size={54} className="mx-auto anim-sway" />
          <p className="font-display italic text-3xl mt-2">{p.word || "Expansion"}</p>
          <p className="small italic mt-1">{affirmation}</p>
          <p className="font-display text-[#D9B878] mt-2 tracking-[.3em]">2027</p>
        </div>
      </div>
      <button className="btn w-full mt-5" disabled={making} onClick={download}>
        {making ? "Making your wallpaper…" : `Download ${format} wallpaper`}</button>
    </Overlay>
  );
}

/* ---------- Animated opening (original 2027-Planner intro, stretched 3s longer: 10.2s) ---------- */
function OpeningIntro({ onDone }: any) {
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);
  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setLeaving(true);
    setTimeout(onDone, 1100);
  };
  useEffect(() => {
    const t = setTimeout(finish, 10200);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") finish(); };
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const words = ["Visions", "Goals", "Habits", "Wealth", "Rituals", "Journal"];
  const caption = "A new year, beautifully planned";
  const graphemes: string[] = (() => {
    const Seg = (Intl as any).Segmenter;
    if (Seg) return Array.from(new Seg("en", { granularity: "grapheme" }).segment(caption), (s: any) => s.segment);
    return Array.from(caption);
  })();
  const rings = [
    { rot: -20, delay: 0.28 },
    { rot: 7, delay: 0.6 },
    { rot: 30, delay: 0.91 },
  ];
  return (
    <div role="dialog" aria-label="Opening — Desi Planner 2027" onClick={finish}
      className={`fixed inset-0 z-[60] overflow-hidden cursor-pointer velvet intro-root ${leaving ? "intro-leaving" : ""}`}>
      <img src={palaceUrl} alt="" aria-hidden
        className="absolute inset-0 w-full h-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_42%,transparent_0%,#380B1Acc_78%,#2A0A16_100%)]" aria-hidden />
      <div className="absolute inset-0 jali opacity-50" aria-hidden />
      {/* aurora blobs, in desi colours */}
      <span className="intro-blob left-[6%] top-[8%] bg-[#C94F73]" aria-hidden />
      <span className="intro-blob right-[4%] top-[22%] bg-[#27676A]" style={{ animationDelay: "-4s" }} aria-hidden />
      <span className="intro-blob left-[30%] bottom-[2%] bg-[#B58A45]" style={{ animationDelay: "-8s" }} aria-hidden />
      <span className="intro-rays" aria-hidden />
      <span className="intro-core" aria-hidden />
      {/* brocade frame */}
      <span className="absolute inset-3 sm:inset-5 border border-[#B58A4588] rounded-[22px] pointer-events-none" aria-hidden />
      <span className="absolute inset-4 sm:inset-6 border border-[#D9B87844] rounded-[18px] pointer-events-none" aria-hidden />
      <Lotus size={64} className="absolute top-6 left-6 anim-sway opacity-80" />
      <Lotus size={64} color="#E88CA5" className="absolute top-6 right-6 anim-sway opacity-80" />
      <Lotus size={52} color="#E88CA5" className="absolute bottom-6 left-8 anim-sway opacity-70" />
      <Lotus size={52} className="absolute bottom-6 right-8 anim-sway opacity-70" />
      {/* floating gold dust / petals rising */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i} className="intro-float" aria-hidden style={{
          left: `${4 + ((i * 71) % 92)}%`,
          width: 5 + (i % 3) * 3, height: 5 + (i % 3) * 3,
          animationDelay: `${(i % 7) * 0.9}s`,
          animationDuration: `${7 + (i % 5)}s`,
          background: i % 3 ? "#E9C87E" : "#E88CA5",
        }} />
      ))}

      <div className="relative h-full flex items-center justify-center px-4">
        {/* three tilted gold orbit rings, each drawing itself, pearl travelling */}
        <svg viewBox="0 0 600 600" aria-hidden
          className="intro-orbits absolute left-1/2 top-1/2 w-[min(94vw,620px)] aspect-square pointer-events-none">
          {rings.map((r) => (
            <g key={r.rot} transform={`rotate(${r.rot} 300 300)`}>
              <ellipse cx="300" cy="300" rx="262" ry="92" fill="none" stroke="#D9B878" strokeWidth="2"
                pathLength={100} strokeDasharray={100} className="intro-ring"
                style={{ animationDelay: `${r.delay}s` }} />
              <circle r="7" fill="#F6EFDF" stroke="#B58A45" strokeWidth="2" opacity="0">
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.9;1"
                  begin={`${r.delay}s`} dur="2s" fill="freeze" />
                <animateMotion dur="2s" begin={`${r.delay}s`} fill="freeze"
                  path="M 38 300 a 262 92 0 1 0 524 0 a 262 92 0 1 0 -524 0" />
              </circle>
            </g>
          ))}
        </svg>

        {/* pearl halo */}
        <div className="intro-halo absolute left-1/2 top-1/2 w-[min(82vw,470px)] aspect-square pointer-events-none" aria-hidden>
          <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full">
            <circle cx="100" cy="100" r="96" fill="none" stroke="#B58A45" strokeWidth="1.4"
              pathLength={100} strokeDasharray={100} className="intro-halo-ring" />
          </svg>
          {Array.from({ length: 40 }).map((_, i) => {
            const a = (i / 40) * Math.PI * 2;
            const big = i % 5 === 0;
            const sz = big ? 11 : 6;
            return (
              <span key={i} className="intro-pearl" style={{
                width: sz, height: sz,
                left: `calc(${50 + Math.cos(a) * 48}% - ${sz / 2}px)`,
                top: `calc(${50 + Math.sin(a) * 48}% - ${sz / 2}px)`,
                animationDelay: `${4.7 + i * 0.04}s`,
              }} />
            );
          })}
        </div>

        <span className="intro-flash" aria-hidden />
        {/* sparkle burst */}
        {Array.from({ length: 30 }).map((_, i) => {
          const a = (i / 30) * Math.PI * 2 + (i % 5) * 0.11;
          const d = 130 + ((i * 53) % 190);
          return (
            <span key={i} className="intro-spark" aria-hidden style={{
              ["--tx" as any]: `${Math.cos(a) * d}px`,
              ["--ty" as any]: `${Math.sin(a) * d}px`,
              animationDelay: `${5 + (i % 6) * 0.043}s`,
              background: i % 3 ? "#E9C87E" : "#E88CA5",
            }} />
          );
        })}

        {/* Word sequence */}
        {words.map((w, i) => (
          <span key={w} className="intro-word font-display italic font-semibold" aria-hidden
            style={{ animationDelay: `${0.57 + i * 0.71}s` }}>{w}</span>
        ))}

        {/* title */}
        <div className="relative z-10 text-center max-w-full">
          <span className="intro-jhumka -left-9 sm:-left-40 top-0" aria-hidden>
            <img src={jhumkaUrl} alt="" className="w-full h-full object-cover object-top mix-blend-multiply" />
          </span>
          <span className="intro-jhumka -right-9 sm:-right-40 top-0" style={{ animationDelay: "6.45s, 7.85s" }} aria-hidden>
            <img src={jhumkaUrl} alt="" className="w-full h-full object-cover object-bottom mix-blend-multiply -scale-x-100" />
          </span>
          <p className="intro-title font-display font-semibold">2027</p>
          <p className="intro-planner font-display">Desi Planner</p>
          <p className="intro-caption font-display" aria-label={caption}>
            {graphemes.map((g, i) => (
              <span key={i} aria-hidden className="intro-char"
                style={{ animationDelay: `${6.5 + i * 0.043}s` }}>{g === " " ? "\u00A0" : g}</span>
            ))}
          </p>
          <span className="intro-line" aria-hidden />
          <span className="intro-plaque">
            <img src={desiCoreUrl} alt="Desi CORE — pink lotus, jasmine and gold jhumkas"
              className="w-full h-full object-cover object-center mix-blend-multiply" />
          </span>
          <span className="intro-stamp right-0 sm:-right-24 top-[38%]" aria-hidden>2027 ✦ Royal</span>
          <span className="intro-cal absolute left-0 sm:-left-32 bottom-2 hidden sm:block w-[104px] rounded-xl bg-[#F8F0DC] border border-[#B58A45] shadow-2xl p-2 text-left" aria-hidden>
            <span className="block font-display font-bold text-[#65172B] text-sm leading-none">January</span>
            <span className="grid grid-cols-7 gap-[3px] mt-1.5">
              {Array.from({ length: 28 }).map((_, i) => (
                <span key={i} className="w-2 h-2 rounded-full"
                  style={{ background: i === 0 ? "#C94F73" : i % 7 === 0 ? "#D9B878" : "#B58A4555" }} />
              ))}
            </span>
          </span>
          <button type="button" onClick={(e) => { e.stopPropagation(); finish(); }}
            className="intro-tap font-display font-semibold block mx-auto mt-4">
            Open the diary
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- App ---------- */
export default function App() {
  const [india, setIndia] = useState(() => indiaParts());
  useEffect(() => {
    const t = setInterval(() => {
      const next = indiaParts();
      setIndia((prev) => (prev.key === next.key && prev.hour === next.hour ? prev : next));
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const [p, setP] = useState<any>(null);
  const [section, setSection] = useState("Overview");
  const [loadError, setLoadError] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [modal, setModal] = useState<string | null>(null);
  const [intro, setIntro] = useState(() =>
    typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [imgUrls, setImgUrls] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const suppressSave = useRef(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingFrame = useRef<{ board: string; index: number } | null>(null);
  const pendingAdd = useRef<{ board: string } | null>(null);
  const photoCbRef = useRef<((key: string) => void) | null>(null);
  const uploadCount = useRef(0);
  const [restoreText, setRestoreText] = useState("");
  const [restoreMsg, setRestoreMsg] = useState("");
  const [confirmErase, setConfirmErase] = useState(false);
  const backupRef = useRef<HTMLTextAreaElement>(null);
  const [celebration, setCelebration] = useState<any>(null);
  const celebrateTimer = useRef<number | null>(null);
  const celebrate = (label: string) => {
    setCelebration({ id: Date.now(), label });
    if (celebrateTimer.current) window.clearTimeout(celebrateTimer.current);
    celebrateTimer.current = window.setTimeout(() => setCelebration(null), 2700);
  };
  const navRef = useRef<HTMLElement>(null);
  const [navPill, setNavPill] = useState<any>(null);
  useEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
      if (nav && active) {
        setNavPill({
          left: active.offsetLeft, top: active.offsetTop,
          width: active.offsetWidth, height: active.offsetHeight,
        });
        nav.scrollTo({
          left: active.offsetLeft - nav.clientWidth / 2 + active.offsetWidth / 2,
          behavior: "smooth",
        });
      }
    };
    measure();
    const t = setTimeout(measure, 120);
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [section]);
  // Scroll reveal: cards below the fold rise in as they arrive.
  useEffect(() => {
    if (!p || intro) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("main .anim-fadeUp"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.remove("reveal-pending");
          e.target.classList.add("revealed");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.94) { el.classList.add("reveal-pending"); io.observe(el); }
    });
    const fallback = setTimeout(() => els.forEach((el) => el.classList.remove("reveal-pending")), 6000);
    return () => { io.disconnect(); clearTimeout(fallback); els.forEach((el) => el.classList.remove("reveal-pending")); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, intro, !!p]);
  const [dockOpen, setDockOpen] = useState(false);
  const [dockText, setDockText] = useState("");
  const [dockTime, setDockTime] = useState("12:00");
  const [dockArea, setDockArea] = useState("Career");
  const [dockMsg, setDockMsg] = useState("");

  const load = async () => {
    setLoadError("");
    let state = defaultPlanner();
    try {
      const res = await client.getPlanner();
      if (res.data) {
        try { state = normalizePlanner(JSON.parse(res.data)); } catch { /* keep sample */ }
      }
    } catch {
      setLoadError("Your journal could not be opened just now.");
      return;
    }
    rollDaily(state, indiaTodayKey());
    state.date = indiaTodayKey();
    suppressSave.current = true;
    setP(state);
    // Picture links resolve on their own, in small batches, so a long
    // list of photos can never stop the journal opening.
    const keys = Array.from(new Set([
      ...Object.values(state.vision?.frames || {}).flat().filter(Boolean),
      ...(state.letters || []).map((l: any) => l.photo).filter((k: any) => k && !String(k).startsWith("art:")),
      ...(state.journal?.cover ? [state.journal.cover] : []),
      ...(state.sandukPhoto ? [state.sandukPhoto] : []),
      ...(state.books || []).map((b: any) => b.cover).filter(Boolean),
      ...(state.moodBoard || []).filter(Boolean),
      ...(state.supplements || []).map((x: any) => x.photo).filter(Boolean),
    ])) as string[];
    for (let i = 0; i < keys.length; i += 40) {
      try {
        const urls = await client.imageUrls({ keys: keys.slice(i, i + 40) });
        const fresh = Object.fromEntries(urls.filter((u) => u.url).map((u) => [u.key, u.url]));
        if (Object.keys(fresh).length) setImgUrls((prev) => ({ ...prev, ...fresh }));
      } catch { /* the journal is open; links can catch up on the next open */ }
    }
  };
  useEffect(() => { load(); }, []);

  // IST midnight rollover: if the planner is sitting on the old India
  // day, it rolls to the new one without a reload.
  const prevIndiaRef = useRef(india.key);
  useEffect(() => {
    const prev = prevIndiaRef.current;
    if (prev !== india.key) {
      prevIndiaRef.current = india.key;
      setP((prevP: any) => {
        if (!prevP) return prevP;
        const next = structuredClone(prevP);
        rollDaily(next, india.key);
        if (next.date === prev) next.date = india.key;
        return next;
      });
    }
  }, [india.key]);

  // Saves run one at a time, always writing the newest state, so a
  // slow earlier save can never land after a newer one and undo it.
  // Hiding the tab flushes a pending save instead of losing it.
  const latestP = useRef<any>(null);
  const saveDirty = useRef(false);
  const saveInFlight = useRef(false);
  const saveTimer = useRef<number | null>(null);
  const flushSave = async () => {
    if (saveTimer.current) { window.clearTimeout(saveTimer.current); saveTimer.current = null; }
    if (!saveDirty.current || saveInFlight.current || !latestP.current) return;
    saveInFlight.current = true;
    setSaveState("saving");
    try {
      let data = JSON.stringify(latestP.current);
      for (;;) {
        await client.savePlanner({ data });
        const newest = JSON.stringify(latestP.current);
        if (newest === data) break;
        data = newest;
      }
      saveDirty.current = false;
      setSaveState("saved");
    } catch { setSaveState("error"); }
    finally { saveInFlight.current = false; }
  };
  useEffect(() => {
    if (!p) return;
    latestP.current = p;
    if (suppressSave.current) { suppressSave.current = false; return; }
    saveDirty.current = true;
    setSaveState("saving");
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => { void flushSave(); }, 700);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p]);
  useEffect(() => {
    const flush = () => { if (document.visibilityState === "hidden") void flushSave(); };
    const flushNow = () => { void flushSave(); };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flushNow);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", flushNow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const up = (fn: (n: any) => void) =>
    setP((prev: any) => { const n = structuredClone(prev); fn(n); return n; });
  const go = (name: string) => {
    setSection(name);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const pickFrame = (board: string, index: number) => {
    photoCbRef.current = null;
    pendingAdd.current = null;
    pendingFrame.current = { board, index };
    if (fileRef.current) fileRef.current.multiple = false;
    fileRef.current?.click();
  };
  const pickBoardPhotos = (board: string) => {
    photoCbRef.current = null;
    pendingFrame.current = null;
    pendingAdd.current = { board };
    if (fileRef.current) fileRef.current.multiple = true;
    fileRef.current?.click();
  };
  const pickPhoto = (cb: (key: string) => void) => {
    pendingFrame.current = null;
    pendingAdd.current = null;
    photoCbRef.current = cb;
    if (fileRef.current) fileRef.current.multiple = false;
    fileRef.current?.click();
  };
  const onFiles = async (list: FileList | null) => {
    const files = list ? Array.from(list) : [];
    const frame = pendingFrame.current;
    const add = pendingAdd.current;
    const cb = photoCbRef.current;
    pendingFrame.current = null;
    pendingAdd.current = null;
    photoCbRef.current = null;
    if (!files.length || (!frame && !add && !cb)) return;
    if (files.some((f) => f.size > 25 * 1024 * 1024)) {
      setUploadError("One of those pictures is over the 25 MB limit — choose smaller ones."); return;
    }
    uploadCount.current += 1;
    setUploading(true); setUploadError("");
    try {
      for (const file of files) {
        const fin = await savePhoto(file);
        setImgUrls((prev) => ({ ...prev, [fin.key]: fin.url }));
        if (cb) cb(fin.key);
        else if (frame) up((n: any) => { n.vision.frames[frame.board][frame.index] = fin.key; });
        else if (add) up((n: any) => { n.vision.frames[add.board].push(fin.key); });
      }
    } catch {
      setUploadError("That picture could not be placed. Try again.");
    } finally {
      uploadCount.current = Math.max(0, uploadCount.current - 1);
      setUploading(uploadCount.current > 0);
    }
  };

  const s = {
    p, up, go, imgUrls, pickFrame, pickBoardPhotos, pickPhoto, uploading, uploadError, celebrate,
    indiaToday: india.key, indiaHour: india.hour,
    openWallpaper: () => setModal("wallpaper"),
  };

  // Keyboard arrow navigation between sections (not while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (modal || intro) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      // Sliders (steps ring, sleep moon, workout slide) own the arrows.
      if (t?.closest?.('[role="slider"], [role="dialog"]')) return;
      const i = SECTIONS.indexOf(section);
      const next = SECTIONS[(i + (e.key === "ArrowRight" ? 1 : SECTIONS.length - 1)) % SECTIONS.length];
      go(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, modal, intro]);

  return (
    <div data-safe-area-inset-root
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}
      className={`min-h-screen overflow-x-clip blockprint ${p?.dark ? "theme-dark" : ""}`}>
      <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--ink)" }}>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Upload a vision picture"
          onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
        <header data-safe-area-sticky-top
          className="sticky z-40 velvet shadow-[0_10px_30px_-12px_#380B1A]"
          style={{ top: "var(--safe-area-inset-top)" }}>
          <div className="max-w-7xl mx-auto px-4 pt-3 pb-2 flex items-center gap-3 flex-wrap">
            <button className="clay-disc w-11 h-11 rounded-full border-2 border-[#D9B878] bg-[#380B1A] font-display font-bold text-lg flex-none"
              aria-label="Settings and membership" onClick={() => p && setModal("settings")}>
              {p?.name ? p.name.slice(0, 1).toUpperCase() : "✦"}
            </button>
            <div className="min-w-0 flex-1 basis-[190px]">
              <p className="font-display text-xl leading-none font-semibold truncate">Desi Royalcore · 2027 Planner</p>
              <p className="text-[.68rem] uppercase tracking-[.22em] text-[#D9B878] [overflow-wrap:anywhere]">
                {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Save failed" : "A royal journal"}
              </p>
            </div>
            {p && (
              <div className="flex items-center gap-2 flex-wrap">
                <button className="chip capitalize" onClick={() => setModal("mood")}>
                  <Heart size={14} />Mood · {p.mood}</button>
                <button className="chip" aria-label={p.dark ? "Light theme" : "Dark theme"}
                  onClick={() => up((n: any) => { n.dark = !n.dark; })}>
                  {p.dark ? <Sun size={15} /> : <Moon size={15} />}{p.dark ? "Light" : "Dark"}</button>
                <button id="install-btn" className="chip chip-on" hidden>Install app</button>

              </div>
            )}
          </div>
          <div className="max-w-7xl mx-auto px-4 pb-3.5">
          <nav ref={navRef} className="clay-tray relative flex gap-1.5 overflow-x-auto no-scrollbar p-1.5" aria-label="Planner sections">
            {navPill && (
              <span aria-hidden className="absolute rounded-full pointer-events-none"
                style={{
                  left: navPill.left, top: navPill.top, width: navPill.width, height: navPill.height,
                  background: "linear-gradient(160deg,#F3DFAE,#D9B878)",
                  border: "1px solid rgba(255,252,240,.75)",
                  boxShadow: "inset 0 2px 3px rgba(255,252,240,.95),inset 0 -5px 9px rgba(137,106,67,.5),5px 7px 14px rgba(20,4,10,.45)",
                  transition: "left .48s cubic-bezier(.34,1.35,.5,1),width .48s cubic-bezier(.34,1.35,.5,1),top .3s ease,height .3s ease",
                }} />
            )}
            {SECTIONS.map((name) => (
              <button key={name} onClick={() => go(name)} aria-current={section === name ? "page" : undefined}
                className={`clay-nav relative z-10 flex-none px-4 py-2 font-display text-[1.05rem] font-semibold ${section === name
                  ? "text-[#3D1220]"
                  : ""}`}>
                {name}
              </button>
            ))}
          </nav>
          </div>
        </header>

        {p?.preview && (
          <div className="bg-[#27676A] text-[#F6EFDF]">
            <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3 flex-wrap">
              <p className="text-sm flex-1 min-w-[220px]">
                You are previewing a member's plan. Every name and number here is made up.</p>
              <button className="btn btn-gold" onClick={() => {
                up((n: any) => { n.preview = false; });
                setModal("settings");
              }}>Begin my membership</button>
            </div>
          </div>
        )}
        {saveState === "error" && p && (
          <div className="bg-[#79263B] text-[#F6EFDF]">
            <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3 flex-wrap">
              <p className="text-sm flex-1">Your last change could not be saved.</p>
              <button className="btn btn-gold" onClick={() => { saveDirty.current = true; void flushSave(); }}>
                Try saving again</button>
            </div>
          </div>
        )}

        <main className={`max-w-7xl mx-auto px-4 pt-6 sm:pt-8 pb-28 ${intro ? "" : "anim-contentRise"}`}>
          {!p && !loadError && (
            <div className="text-center py-24">
              <Lotus size={90} className="mx-auto anim-sway" />
              <p className="font-display italic text-2xl mt-4">Opening your royal journal…</p>
            </div>
          )}
          {loadError && (
            <div className="text-center py-24">
              <Lotus size={70} className="mx-auto" />
              <h1 className="font-display text-3xl font-semibold mt-4">{loadError}</h1>
              <button className="btn mt-4" onClick={load}>Try again</button>
            </div>
          )}
          {p && (
            <div key={section} className="anim-sectionIn">
              {section === "Overview" && <Overview s={s} />}
              {section === "Calendar" && <Calendar s={s} />}
              {section === "Vision" && <Vision s={s} />}
              {section === "Goals" && <Goals s={s} />}
              {section === "Habits" && <Habits s={s} />}
              {section === "Week" && <Week s={s} />}
              {section === "Today" && <Today s={s} />}
              {section === "Wealth" && <Wealth s={s} />}
              {section === "Time" && <TimeAI s={s} />}
              {section === "Library" && <Library s={s} />}
              {section === "Letter Jar" && <LetterJar s={s} />}
              {section === "Journal" && <Journal s={s} />}
            </div>
          )}
          {p && (
            <footer className="mt-12 text-center">
              <Divider />
              <p className="font-display italic opacity-70">Desi · kept like a palace journal, one day at a time</p>
            </footer>
          )}
        </main>

        {p && modal === "mood" && (
          <Overlay onClose={() => setModal(null)} label="Mood">
            <h2 className="font-display text-3xl font-semibold">Mood</h2>
            <div className="flex flex-wrap gap-2 mt-4">
              {MOODS.map((m) => (
                <button key={m} className={`chip capitalize ${p.mood === m ? "chip-on" : ""}`}
                  onClick={() => up((n: any) => {
                    n.mood = m;
                    n.checkins = { ...(n.checkins || {}), [india.key]: { mood: m, energy: n.energy } };
                  })}>{m}</button>
              ))}
            </div>
            <label className="small block mt-5">Energy — {p.energy} of 10</label>
            <input type="range" min={1} max={10} value={p.energy} aria-label="Energy"
              onChange={(e) => up((n: any) => {
                n.energy = Number(e.target.value);
                n.checkins = { ...(n.checkins || {}), [india.key]: { mood: n.mood, energy: n.energy } };
              })} />
            <button className="btn w-full mt-4" onClick={() => setModal(null)}>Done</button>
          </Overlay>
        )}

        {p && modal === "wallpaper" && <WallpaperModal p={p} imgUrls={imgUrls} onClose={() => setModal(null)} />}
        {p && modal === "settings" && (
          <Overlay onClose={() => setModal(null)} label="Settings and membership">
            <h2 className="font-display text-3xl font-semibold">Settings & membership</h2>
            <div className="grid gap-3 mt-4">
              <label className="block"><span className="small">Your name</span>
                <input className="inp mt-1" value={p.name} aria-label="Your name"
                  onChange={(e) => up((n: any) => { n.name = e.target.value; })} /></label>
              <label className="block"><span className="small">Word of the year</span>
                <input className="inp mt-1" value={p.word} aria-label="Word of the year"
                  onChange={(e) => up((n: any) => { n.word = e.target.value; })} /></label>
              <label className="block"><span className="small">Intention</span>
                <textarea className="inp mt-1" rows={2} value={p.intention} aria-label="Intention"
                  onChange={(e) => up((n: any) => { n.intention = e.target.value; })} /></label>
              <div className="grid grid-cols-3 gap-3">
                <label className="block"><span className="small">Glasses of water a day</span>
                  <input type="number" className="inp mt-1" value={p.waterGoal || 8} aria-label="Glasses of water a day"
                    onChange={(e) => up((n: any) => { n.waterGoal = Math.max(1, Number(e.target.value) || 8); })} /></label>
                <label className="block"><span className="small">Daily steps goal</span>
                  <input type="number" className="inp mt-1" value={p.stepsGoal || 10000} aria-label="Daily steps goal"
                    onChange={(e) => up((n: any) => { n.stepsGoal = Math.max(100, Number(e.target.value) || 10000); })} /></label>
                <label className="block"><span className="small">Currency</span>
                  <select className="inp mt-1" value={p.wealth.currency} aria-label="Currency"
                    onChange={(e) => up((n: any) => { n.wealth.currency = e.target.value; })}>
                    {["€", "$", "£", "₹"].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select></label>
              </div>
              <p className="small italic">First time here? Your name, your word for 2027 and your intention above begin your membership — everything saves as you write.</p>
            </div>
            <Divider />
            <label className="block"><span className="small">Backup — copy this somewhere safe</span>
              <textarea ref={backupRef} className="inp mt-1 !text-[.65rem]" rows={3} readOnly
                value={JSON.stringify(p)} aria-label="Backup text" /></label>
            <button className="btn btn-ghost mt-2" onClick={() => {
              backupRef.current?.select();
              const copied = document.execCommand("copy");
              setRestoreMsg(copied ? "Backup copied." : "Copy did not work — the backup is selected, copy it by hand.");
            }}><Copy size={14} />Copy backup</button>
            <button className="btn mt-2 ml-2" onClick={() => void downloadBackup(p)}>Download backup file</button>
            <label className="btn btn-ghost mt-2 ml-2">Open backup file<input type="file" accept=".json,application/json" className="sr-only"
              onChange={async (e) => { const f = e.target.files?.[0]; if (f) setRestoreText(await f.text()); setRestoreMsg(f ? "File loaded. Press Restore a backup." : ""); }} /></label>
            <label className="block mt-4"><span className="small">Restore a backup</span>
              <textarea className="inp mt-1 !text-[.65rem]" rows={3} value={restoreText}
                placeholder="Paste a backup here…" aria-label="Restore a backup"
                onChange={(e) => setRestoreText(e.target.value)} /></label>
            <button className="btn btn-ghost mt-2" onClick={async () => {
              try {
                const parsed = JSON.parse(restoreText);
                if (!parsed || typeof parsed !== "object" || !("goals" in parsed)) throw new Error("bad");
                suppressSave.current = false;
                const restored = normalizePlanner(await restorePhotos(parsed));
                rollDaily(restored, india.key);
                restored.date = india.key;
                setP(restored);
                setRestoreMsg("Backup restored."); setTimeout(() => location.reload(), 1200);
              } catch { setRestoreMsg("That backup could not be read."); }
            }}>Restore a backup</button>
            {restoreMsg && <p className="small mt-2 italic">{restoreMsg}</p>}
            <Divider />
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-ghost" onClick={() => { setModal(null); setIntro(true); }}>Play the opening</button>
              <button className="btn btn-ghost" onClick={() => {
                const example = defaultPlanner();
                example.dailyDate = india.key; example.date = india.key;
                setP(example); setRestoreMsg("Example plan reloaded.");
              }}>
                Reload example plan</button>
              {!confirmErase ? (
                <button className="btn btn-ghost" onClick={() => setConfirmErase(true)}>
                  <Trash2 size={14} />Erase everything</button>
              ) : (
                <>
                  <button className="btn" onClick={() => {
                    const fresh = blankPlanner();
                    fresh.dailyDate = india.key; fresh.date = india.key;
                    setP(fresh); setConfirmErase(false); setRestoreMsg("Erased. A fresh journal.");
                  }}>
                    Yes, erase everything</button>
                  <button className="btn btn-ghost" onClick={() => setConfirmErase(false)}>Keep my journal</button>
                </>
              )}
            </div>
          </Overlay>
        )}
        {celebration && (
          <div key={celebration.id} className="fixed inset-0 z-[55] pointer-events-none overflow-hidden" aria-live="polite">
            {Array.from({ length: 42 }).map((_, i) => (
              <span key={i} className="confetti-piece" style={{
                left: `${(i * 37 + 3) % 100}%`,
                background: ["#C94F73", "#E9C87E", "#27676A", "#B66E76", "#F6EFDF"][i % 5],
                animationDelay: `${(i % 10) * 0.09}s`,
                ["--drift" as any]: `${(i % 2 ? 1 : -1) * (24 + (i % 5) * 18)}px`,
              }} />
            ))}
            <div className="absolute inset-x-0 top-[16%] flex flex-col items-center px-4">
              <span className="relative flex items-center justify-center">
                {Array.from({ length: 16 }).map((_, i) => {
                  const a = (i / 16) * Math.PI * 2;
                  const d = 74 + (i % 4) * 22;
                  return <span key={i} className="pearl-burst" style={{
                    width: 7 + (i % 3) * 3, height: 7 + (i % 3) * 3,
                    ["--tx" as any]: `${Math.cos(a) * d}px`, ["--ty" as any]: `${Math.sin(a) * d}px`,
                    animationDelay: `${0.25 + (i % 5) * 0.06}s`,
                  }} />;
                })}
                <span className="big-tick w-20 h-20 rounded-full bg-gradient-to-br from-[#C94F73] to-[#65172B] border-2 border-[#D9B878] shadow-2xl flex items-center justify-center text-[#F6EFDF]">
                  <Check size={42} strokeWidth={3.2} />
                </span>
              </span>
              <p className="float-label font-display italic font-semibold text-2xl sm:text-3xl text-[#F6EFDF] bg-[#4A1022E6] border border-[#D9B878] rounded-full px-6 py-2.5 shadow-2xl text-center mt-3">
                {celebration.label}</p>
            </div>
          </div>
        )}

        {p && !intro && (
          <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]">
            {dockOpen && (
              <div className="parchment gold-frame rounded-[22px] p-4 w-[320px] max-w-full anim-dockIn">
                <p className="font-display font-semibold text-xl">Quick add to today</p>
                <input className="inp mt-2" value={dockText} placeholder="Add to today…" aria-label="Quick add to today"
                  autoFocus onChange={(e) => setDockText(e.target.value)} />
                <div className="flex gap-2 mt-2">
                  <input type="time" className="inp !w-[7.5rem]" value={dockTime} aria-label="Quick add time"
                    onChange={(e) => setDockTime(e.target.value)} />
                  <select className="inp flex-1" value={dockArea} aria-label="Quick add life area"
                    onChange={(e) => setDockArea(e.target.value)}>
                    {AREAS.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </div>
                <button className="btn w-full mt-3" onClick={() => {
                  if (!dockText.trim()) { setDockMsg("Write the thing first."); return; }
                  up((n: any) => {
                    (n.schedule[india.key] ||= []).push({ id: uid(), time: dockTime, title: dockText.trim(), area: dockArea, done: false });
                  });
                  setDockMsg(`Added to today at ${dockTime}.`);
                  setDockText("");
                }}><Plus size={15} />Add to today</button>
                {dockMsg && <p className="small italic mt-2" role="status">{dockMsg}</p>}
              </div>
            )}
            <button className="btn btn-gold !px-5 !py-3 shadow-2xl" aria-expanded={dockOpen}
              onClick={() => setDockOpen(!dockOpen)}>
              {dockOpen ? <X size={16} /> : <Plus size={16} />}{dockOpen ? "Close" : "Quick add"}
            </button>
          </div>
        )}

        {intro && <OpeningIntro onDone={() => setIntro(false)} />}
      </div>
    </div>
  );
}

function eventsOn(p: any, date: string) {
  const trips = (p.trips || []).filter((t: any) => t.date === date);
  const names = trips.map((t: any) => t.name.toLowerCase());
  return [
    ...(p.birthdays || []).filter((b: any) => b.date.slice(5) === date.slice(5)).map((b: any) => ({ id: b.id, kind: "birthday", title: `${b.name}'s birthday` })),
    ...trips.map((t: any) => ({ id: t.id, kind: "trip", title: t.name })),
    ...(p.countdowns || []).filter((c: any) => c.date === date && !names.includes(c.name.toLowerCase())).map((c: any) => ({ id: c.id, kind: "countdown", title: c.name })),
  ];
}
function DayEvents({ p, date }: any) {
  return <span className="flex flex-wrap gap-1 my-1">{eventsOn(p, date).map((e: any) => (
    <span key={e.id} className="day-event" style={{ background: CAL_KINDS[e.kind].bg, color: CAL_KINDS[e.kind].fg }}>{e.title}</span>))}</span>;
}
function TodoCards({ s }: any) {
  const { p, up } = s;
  const late = Array.from({ length: 14 }, (_, i) => addDays(p.date, -i - 1))
    .flatMap((d) => (p.schedule[d] || []).filter((x: any) => !x.done).map((x: any) => ({ ...x, day: d })));
  const change = (it: any, move: boolean) => up((n: any) => {
    const x = n.schedule[it.day].find((y: any) => y.id === it.id); if (!x) return;
    if (!move) { x.done = true; return; }
    n.schedule[it.day] = n.schedule[it.day].filter((y: any) => y.id !== it.id);
    (n.schedule[n.date] ||= []).push(x);
  });
  return (<>
    <Card title="To-do list" icon={Target}>
      <p className="small mb-2">This week's big three (shared with Week)</p>
      <BigThree s={s} />
      {late.length > 0 && <p className="small mt-4 mb-2">Unfinished from earlier days</p>}
      <ul className="space-y-2">{late.map((it: any) => (
        <li key={`${it.day}-${it.id}`} className="clay-row flex items-center gap-2">
          <input type="checkbox" checked={false} aria-label={`Finish ${it.title}`} onChange={() => change(it, false)} />
          <span className="text-sm flex-1 [overflow-wrap:anywhere]">{it.title} <small className="opacity-60">{fmtShort(it.day)}</small></span>
          <button className="chip" onClick={() => change(it, true)}>Move here</button>
        </li>))}</ul>
    </Card>
    <Card title="Habits for this day" icon={Flower2}>
      {p.habits.map((h: any, i: number) => (
        <label key={h.name} className="clay-row flex items-center gap-2.5 mb-2">
          <input type="checkbox" checked={!!h.days[p.date]} onChange={(e) => up((n: any) => { n.habits[i].days[p.date] = e.target.checked; })} />
          <span className="text-sm flex-1">{h.name}</span></label>))}
      <button className="btn btn-ghost mt-1" onClick={() => s.go("Habits")}>Open Habits</button>
    </Card>
  </>);
}
