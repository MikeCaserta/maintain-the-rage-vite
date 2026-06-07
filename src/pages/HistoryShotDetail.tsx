import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Companion, CompanionState } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, Profile } from "@/lib/profile";
import { loadReviews, Review } from "@/lib/reviews";
import { FeedbackView } from "./Upload";
import { ShareCardButton } from "@/components/ShareCard";
import { SPORTS } from "@/lib/sports";
import { analyzeProgress } from "@/lib/api";

const VERDICT: Record<Review["verdict"], { dot: string; label: string }> = {
  progressing: { dot: "bg-green-400", label: "Progressing" },
  "needs-work": { dot: "bg-amber-400", label: "Needs work" },
  first: { dot: "bg-white/40", label: "Baseline" },
};

export default function HistoryShotDetail() {
  const navigate = useNavigate();
  const { shot: shotParam } = useParams<{ shot: string }>();
  const shot = decodeURIComponent(shotParam ?? "");

  const [p, setP] = useState<Profile | null>(null);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const [companion, setCompanion] = useState<CompanionState>("idle");

  useEffect(() => {
    const prof = loadProfile();
    if (!prof) navigate("/", { replace: true });
    else setP(prof);
  }, [navigate]);

  const series = useMemo(
    () => loadReviews().filter((r) => r.shot.toLowerCase() === shot.toLowerCase()).sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)),
    [shot]
  );

  async function buildTrend() {
    if (!p || !series.length) return;
    setBusy(true); setSummary(""); setCompanion("thinking");
    try {
      const result = await analyzeProgress(p, shot, series.map((r) => ({ createdAt: r.createdAt, verdict: r.verdict, issues: r.issues, feedbackSummary: r.feedback.slice(0, 400) })));
      setSummary(result); setCompanion("talking");
    } catch { setSummary("Connection issue — try again."); }
    finally { setBusy(false); setTimeout(() => setCompanion("idle"), 1600); }
  }

  if (!p) return null;

  return (
    <main className="px-4 pt-5">
      <header className="flex items-center gap-3">
        <Companion state={companion} size={56} />
        <div>
          <h1 className="font-black text-lg">{shot} over time</h1>
          <p className="text-xs text-chalk/60">{series.length} review{series.length !== 1 ? "s" : ""} · oldest → newest</p>
        </div>
      </header>

      {series.length === 0 ? (
        <section className="card p-6 mt-6 text-center">
          <p className="text-chalk/80 mb-3">No {shot} reviews yet.</p>
          <Link to="/upload" className="btn btn-primary inline-block px-6 py-3">Record your {shot}</Link>
        </section>
      ) : (
        <>
          <section className="card p-4 mt-4">
            {!summary ? (
              <button onClick={buildTrend} disabled={busy} className="btn btn-primary w-full py-3 disabled:opacity-50">{busy ? "Reading your journey…" : "📈 Coach my progress on this shot"}</button>
            ) : (
              <FeedbackView markdown={summary} />
            )}
          </section>
          <div className="mt-3">
            <ShareCardButton data={{ headline: `My ${shot} journey`, sub: `${series.length} review${series.length !== 1 ? "s" : ""} tracked · ${VERDICT[series[series.length - 1].verdict].label}`, name: p.name, sport: SPORTS[p.sport]?.name || "Tennis", badge: VERDICT[series[series.length - 1].verdict].label }} label="Share my journey" />
          </div>
          <section className="mt-5 mb-2">
            <p className="text-xs text-chalk/50 uppercase tracking-wide mb-2">Timeline</p>
            <div className="relative pl-5">
              <div className="absolute left-[6px] top-1 bottom-1 w-px bg-white/15" />
              {series.map((r, i) => (
                <div key={r.id} className="relative mb-3">
                  <span className={`absolute -left-[14px] top-3 h-3 w-3 rounded-full ${VERDICT[r.verdict].dot}`} />
                  <Link to={`/history/${r.id}`} className="card p-3 flex items-center gap-3 active:scale-[0.99] transition">
                    {r.thumbs[0] ? <img src={r.thumbs[0]} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-white/10" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold">Review #{i + 1}</p>
                      <p className="text-xs text-chalk/55">{new Date(r.createdAt).toLocaleDateString()}</p>
                      {r.issues[0] && <p className="text-xs text-chalk/60 truncate mt-0.5">{r.issues[0]}</p>}
                    </div>
                    <span className="text-[10px] text-chalk/60">{VERDICT[r.verdict].label}</span>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
      <Link to="/history" className="text-xs text-accent">← All reviews</Link>
      <div className="h-4" />
      <BottomNav />
    </main>
  );
}
