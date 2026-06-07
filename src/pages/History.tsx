import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Companion } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, Profile } from "@/lib/profile";
import { loadReviews, Review } from "@/lib/reviews";

const VERDICT_STYLE: Record<Review["verdict"], { label: string; cls: string }> = {
  progressing: { label: "Progressing", cls: "bg-green-400/20 text-green-300" },
  "needs-work": { label: "Needs work", cls: "bg-amber-400/20 text-amber-300" },
  first: { label: "Baseline", cls: "bg-white/15 text-chalk/70" },
};

export default function History() {
  const navigate = useNavigate();
  const [p, setP] = useState<Profile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    const prof = loadProfile();
    if (!prof) { navigate("/", { replace: true }); return; }
    setP(prof); setReviews(loadReviews());
  }, [navigate]);

  const byShot = useMemo(() => {
    const m: Record<string, Review[]> = {};
    for (const r of reviews) (m[r.shot] ??= []).push(r);
    return m;
  }, [reviews]);

  if (!p) return null;

  return (
    <main className="px-4 pt-5">
      <header className="flex items-center gap-3">
        <Companion state="idle" size={56} />
        <div>
          <h1 className="font-black text-lg">Your Reviews</h1>
          <p className="text-xs text-chalk/60">Track your progress over time</p>
        </div>
      </header>

      {reviews.length === 0 ? (
        <section className="card p-6 mt-6 text-center">
          <p className="text-chalk/80 mb-3">No reviews yet.</p>
          <Link to="/upload" className="btn btn-primary inline-block px-6 py-3">Analyse your first clip</Link>
        </section>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-2 mt-4">
            {Object.entries(byShot).map(([shot, list]) => {
              const latest = list[0];
              return (
                <Link key={shot} to={`/history/shot/${encodeURIComponent(shot)}`} className="card p-3 flex items-center justify-between active:scale-[0.99] transition">
                  <div>
                    <p className="font-bold">{shot} <span className="text-accent text-xs">· track over time →</span></p>
                    <p className="text-xs text-chalk/55">{list.length} review{list.length > 1 ? "s" : ""}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${VERDICT_STYLE[latest.verdict].cls}`}>{VERDICT_STYLE[latest.verdict].label}</span>
                </Link>
              );
            })}
          </section>
          <section className="mt-5 space-y-2 mb-2">
            <p className="text-xs text-chalk/50 uppercase tracking-wide">All reviews</p>
            {reviews.map((r) => (
              <Link key={r.id} to={`/history/${r.id}`} className="card p-3 flex items-center gap-3 active:scale-[0.99] transition">
                {r.thumbs[0] ? <img src={r.thumbs[0]} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-white/10" />}
                <div className="flex-1 min-w-0">
                  <p className="font-bold truncate">{r.shot}</p>
                  <p className="text-xs text-chalk/55">{new Date(r.createdAt).toLocaleDateString()} · {new Date(r.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <span className={`text-[10px] px-2 py-1 rounded-full ${VERDICT_STYLE[r.verdict].cls}`}>{VERDICT_STYLE[r.verdict].label}</span>
              </Link>
            ))}
          </section>
        </>
      )}
      <BottomNav />
    </main>
  );
}
