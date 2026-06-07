import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion, CompanionState } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, Profile, recordSession } from "@/lib/profile";
import { SPORTS } from "@/lib/sports";
import { generateSession } from "@/lib/api";

const DURATIONS = [30, 45, 60, 90];

function bold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="text-chalk">{part.slice(2, -2)}</strong>
      : <span key={i}>{part.replace(/\*/g, "")}</span>
  );
}

function PlanView({ markdown }: { markdown: string }) {
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-chalk/85">
      {markdown.split("\n").map((raw, i) => {
        const line = raw.trimEnd();
        if (!line.trim()) return <div key={i} className="h-1" />;
        if (line.startsWith("## ")) return <h3 key={i} className="font-bold text-accent mt-3">{bold(line.slice(3))}</h3>;
        if (line.startsWith("# ")) return <h2 key={i} className="text-lg font-black mt-1">{bold(line.slice(2))}</h2>;
        if (line.startsWith("- ") || line.startsWith("* ")) return <div key={i} className="flex gap-2 pl-1"><span className="text-accent">•</span><span>{bold(line.slice(2))}</span></div>;
        return <p key={i}>{bold(line)}</p>;
      })}
    </div>
  );
}

export default function Session() {
  const navigate = useNavigate();
  const [p, setP] = useState<Profile | null>(null);
  const [minutes, setMinutes] = useState(45);
  const [focus, setFocus] = useState("");
  const [plan, setPlan] = useState("");
  const [busy, setBusy] = useState(false);
  const [companion, setCompanion] = useState<CompanionState>("idle");

  useEffect(() => {
    const prof = loadProfile();
    if (!prof) navigate("/", { replace: true });
    else setP(prof);
  }, [navigate]);

  async function generate() {
    if (!p) return;
    setBusy(true); setPlan(""); setCompanion("thinking");
    try {
      const result = await generateSession(p, minutes, focus);
      setPlan(result); setCompanion("celebrate");
      setP(recordSession(p));
    } catch { setPlan("Connection issue — try again."); }
    finally { setBusy(false); setTimeout(() => setCompanion("idle"), 1800); }
  }

  if (!p) return null;
  const sport = SPORTS[p.sport];

  return (
    <main className="px-4 pt-5">
      <header className="flex items-center gap-3">
        <Companion state={busy ? "thinking" : companion} size={56} />
        <div>
          <h1 className="font-black text-lg">Training Session</h1>
          <p className="text-xs text-chalk/60">{sport.emoji} {sport.name} · built for {p.name}</p>
        </div>
      </header>
      <section className="card p-4 mt-4">
        <p className="text-sm font-bold mb-2">How long today?</p>
        <div className="grid grid-cols-4 gap-2">
          {DURATIONS.map((d) => (
            <button key={d} onClick={() => setMinutes(d)} className={`card py-3 text-sm font-bold ${minutes === d ? "ring-2 ring-accent text-accent" : ""}`}>{d}m</button>
          ))}
        </div>
        <p className="text-sm font-bold mt-4 mb-2">Anything to focus on? (optional)</p>
        <input value={focus} onChange={(e) => setFocus(e.target.value)} placeholder={`e.g. ${sport.focusAreas.slice(0, 2).join(", ")}`} className="w-full card px-4 py-3 bg-transparent outline-none text-sm" />
        <button onClick={generate} disabled={busy} className="btn btn-primary w-full py-3 mt-4 disabled:opacity-50">
          {busy ? "Building your session…" : "⚡ Generate my training session"}
        </button>
      </section>
      {plan && <section className="card p-4 mt-4 mb-2 animate-pop"><PlanView markdown={plan} /></section>}
      <p className="text-xs text-chalk/40 mt-3 pb-2">Plans adapt to your age, level and sport. Save or screenshot the ones you like.</p>
      <BottomNav />
    </main>
  );
}
