import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Companion } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, logout, Profile } from "@/lib/profile";
import { SPORTS } from "@/lib/sports";
import { callCoach } from "@/lib/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [p, setP] = useState<Profile | null>(null);
  const [tip, setTip] = useState<string>("");
  const [loadingTip, setLoadingTip] = useState(false);

  useEffect(() => {
    const prof = loadProfile();
    if (!prof) { navigate("/", { replace: true }); return; }
    setP(prof);
    const sport = SPORTS[prof.sport];
    setTip(sport.starterTips[Math.floor(Math.random() * sport.starterTips.length)]);
  }, [navigate]);

  async function freshTip() {
    if (!p) return;
    setLoadingTip(true);
    try {
      const reply = await callCoach(p, [{ role: "user", content: "Give me ONE short, specific tip for today that fits my level and age. One or two sentences only." }]);
      setTip(reply);
    } finally { setLoadingTip(false); }
  }

  function handleLogout() { logout(); navigate("/login", { replace: true }); }

  if (!p) return null;
  const sport = SPORTS[p.sport];

  const daysSince = p.lastActive ? Math.floor((Date.now() - new Date(p.lastActive).getTime()) / 86400000) : null;
  const greeting = daysSince === null
    ? `Welcome, ${p.name}! Let's build your game.`
    : daysSince >= 4 ? `${p.name}, it's been ${daysSince} days. Your goals won't chase themselves — let's get back on court.`
    : daysSince >= 2 ? `Good to see you back, ${p.name}. Even 15 focused minutes today keeps the momentum.`
    : `Let's go, ${p.name}! Consistency is how champions are built.`;

  return (
    <main className="px-4 pt-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-chalk/60 text-sm">{sport.emoji} {sport.name}</p>
          <h1 className="text-2xl font-black">Hi, {p.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleLogout} className="text-xs text-chalk/50 hover:text-chalk/80 transition">Log out</button>
          <Companion state="talking" size={64} />
        </div>
      </header>

      <div className="card p-4 mt-4 animate-pop"><p className="text-chalk/90">{greeting}</p></div>

      <div className="grid grid-cols-3 gap-3 mt-4">
        <Stat label="Day streak" value={p.streak} />
        <Stat label="Sessions" value={p.sessions} />
        <Stat label="Plan" value={p.subscribed ? "Active" : "Trial"} small />
      </div>

      <section className="card p-4 mt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Today's tip</h2>
          <button onClick={freshTip} disabled={loadingTip} className="text-xs text-accent disabled:opacity-50">
            {loadingTip ? "Thinking…" : "↻ New tip"}
          </button>
        </div>
        <p className="text-chalk/80 mt-2 text-sm leading-relaxed">{tip}</p>
      </section>

      <section className="grid grid-cols-2 gap-3 mt-4">
        <Action href="/coach" icon="💬" title="Ask your coach" sub="Chat & get guidance" />
        <Action href="/camera" icon="🎥" title="Analyse my form" sub="Camera technique check" />
        <Action href="/upload" icon="📹" title="Video review" sub="Upload a clip for feedback" />
        <Action href="/history" icon="📈" title="My progress" sub="Past reviews & trends" />
        <Action href="/session" icon="📋" title="Training session" sub="Build today's plan" />
        <Action href="/parent" icon="👨‍👩‍👧" title="Parent guide" sub="Support your junior" />
        <Action href="/paywall" icon="⭐" title="My plan" sub="Manage subscription" />
      </section>

      <section className="card p-4 mt-4 mb-2">
        <h2 className="font-bold mb-2">Your focus areas</h2>
        <div className="flex flex-wrap gap-2">
          {sport.focusAreas.map((f) => (
            <Link key={f} to={`/focus/${f.toLowerCase().replace(/\s+/g, "-")}`} className="text-xs bg-white/10 hover:bg-accent/20 hover:text-accent rounded-full px-3 py-1 transition active:scale-95">{f}</Link>
          ))}
        </div>
      </section>

      <BottomNav />
    </main>
  );
}

function Stat({ label, value, small }: { label: string; value: string | number; small?: boolean }) {
  return (
    <div className="card p-3 text-center">
      <div className={`font-black ${small ? "text-lg" : "text-2xl"} text-accent`}>{value}</div>
      <div className="text-[11px] text-chalk/60 mt-1">{label}</div>
    </div>
  );
}

function Action({ href, icon, title, sub }: { href: string; icon: string; title: string; sub: string }) {
  return (
    <Link to={href} className="card p-4 active:scale-[0.98] transition">
      <div className="text-2xl">{icon}</div>
      <div className="font-bold mt-1">{title}</div>
      <div className="text-xs text-chalk/60">{sub}</div>
    </Link>
  );
}
