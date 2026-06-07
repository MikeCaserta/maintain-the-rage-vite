import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Companion, CompanionState } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, Profile, recordSession } from "@/lib/profile";
import { SPORTS } from "@/lib/sports";
import { extractFrames } from "@/lib/frames";
import { findShot, shotsForSport } from "@/lib/proReference";
import { loadReviews, newId, priorReviewsForShot, Review, saveReview, shrink } from "@/lib/reviews";
import { analyzeVideo } from "@/lib/api";
import { syncUp } from "@/lib/account";

type Stage = "idle" | "reading" | "ready" | "analysing" | "done" | "error";

function bold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="text-chalk">{part.slice(2, -2)}</strong>
      : <span key={i}>{part.replace(/\*/g, "")}</span>
  );
}

export function FeedbackView({ markdown }: { markdown: string }) {
  const lines = markdown.split("\n").filter((l) => !/^VERDICT:/i.test(l.trim()));
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-chalk/85">
      {lines.map((raw, i) => {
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

function extractIssues(feedback: string): string[] {
  const lines = feedback.split("\n");
  const idx = lines.findIndex((l) => /work on this next/i.test(l));
  const region = idx >= 0 ? lines.slice(idx + 1, idx + 4) : lines.slice(0, 3);
  const text = region.join(" ").replace(/\*\*/g, "").replace(/[#>-]/g, "").trim();
  const firstSentence = text.split(/[.!?]/)[0]?.trim();
  return firstSentence ? [firstSentence.slice(0, 80)] : [];
}

export default function Upload() {
  const navigate = useNavigate();
  const [p, setP] = useState<Profile | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [frames, setFrames] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);
  const [shotKey, setShotKey] = useState<string>("");
  const [note, setNote] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [errMsg, setErrMsg] = useState("");
  const [feedback, setFeedback] = useState("");
  const [companion, setCompanion] = useState<CompanionState>("idle");

  useEffect(() => {
    const prof = loadProfile();
    if (!prof) { navigate("/", { replace: true }); return; }
    setP(prof);
    const shots = shotsForSport(prof.sport);
    if (shots[0]) setShotKey(shots[0].key);
  }, [navigate]);

  const shots = p ? shotsForSport(p.sport) : [];
  const pro = useMemo(() => (p ? findShot(p.sport, shotKey) : undefined), [p, shotKey]);
  const priorCount = p ? priorReviewsForShot(pro?.label ?? shotKey).length : 0;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStage("reading"); setErrMsg(""); setFeedback(""); setCompanion("thinking");
    try {
      const f = await extractFrames(file, 8, 640);
      setFrames(f); setSelected(Math.floor(f.length / 2)); setStage("ready"); setCompanion("watching");
    } catch (err: any) {
      setErrMsg(err?.message || "Couldn't read that video. Try a shorter MP4/MOV clip.");
      setStage("error"); setCompanion("idle");
    }
  }

  async function analyse() {
    if (!p || !frames.length) return;
    setStage("analysing"); setCompanion("thinking");
    const shotLabel = pro?.label ?? shotKey ?? "shot";
    const prior = priorReviewsForShot(shotLabel).map((r) => ({ createdAt: r.createdAt, issues: r.issues, feedbackSummary: r.feedback.slice(0, 500) }));
    try {
      const { feedback: fb, verdict } = await analyzeVideo(p, frames, note, shotLabel, pro?.checkpoints ?? [], prior);
      setFeedback(fb); setStage("done"); setCompanion("talking");
      setP(recordSession(p));
      const thumbs = await Promise.all(frames.filter((_, i) => i % 2 === 0).slice(0, 4).map((f) => shrink(f)));
      const review: Review = { id: newId(), createdAt: new Date().toISOString(), sport: p.sport, shot: shotLabel, note, thumbs, feedback: fb, issues: extractIssues(fb), verdict: (verdict as Review["verdict"]) ?? "first" };
      saveReview(review);
      syncUp();
    } catch {
      setFeedback("Connection issue — try again."); setStage("done");
    } finally { setTimeout(() => setCompanion("idle"), 1800); }
  }

  function reset() {
    setFrames([]); setFeedback(""); setNote(""); setStage("idle");
    if (fileRef.current) fileRef.current.value = "";
  }

  if (!p) return null;
  const sport = SPORTS[p.sport];

  return (
    <main className="px-4 pt-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Companion state={companion} size={56} />
          <div>
            <h1 className="font-black text-lg">Video Review</h1>
            <p className="text-xs text-chalk/60">{sport.emoji} {sport.name} · upload a clip, get coached</p>
          </div>
        </div>
        <Link to="/history" className="text-xs text-accent">History →</Link>
      </header>

      <section className="card p-4 mt-4">
        <p className="text-sm font-bold mb-2">Which shot is this?</p>
        <div className="flex flex-wrap gap-2">
          {shots.map((s) => (
            <button key={s.key} onClick={() => setShotKey(s.key)} className={`text-sm px-3 py-2 rounded-full ${shotKey === s.key ? "bg-accent text-baseline font-bold" : "bg-white/10 text-chalk/80"}`}>{s.label}</button>
          ))}
        </div>
        {priorCount > 0 && <p className="text-xs text-chalk/50 mt-2">I have {priorCount} past {pro?.label ?? "shot"} review{priorCount > 1 ? "s" : ""} to compare against.</p>}
      </section>

      {(stage === "idle" || stage === "error") && (
        <section className="card p-5 mt-4 text-center">
          <p className="text-sm text-chalk/80 mb-3">Film <strong>side-on</strong>, whole body in frame, good light, a few reps.</p>
          <button onClick={() => fileRef.current?.click()} className="btn btn-primary px-6 py-3">📹 Choose a video</button>
          <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={onFile} />
          {stage === "error" && <p className="text-red-300 text-sm mt-3">{errMsg}</p>}
        </section>
      )}

      {stage === "reading" && <section className="card p-6 mt-4 text-center text-chalk/80">Reading your clip…</section>}

      {(stage === "ready" || stage === "analysing" || stage === "done") && (
        <>
          {pro && (
            <section className="card p-4 mt-4">
              <p className="text-sm font-bold mb-2">Compare to the pro model</p>
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-chalk/60 mb-1">You</p><img src={frames[selected]} alt="your frame" className="rounded-lg w-full object-cover aspect-[3/4] bg-black/30" /></div>
                <div><p className="text-xs text-chalk/60 mb-1">Pro reference</p><div className="rounded-lg w-full aspect-[3/4] bg-black/30 flex items-center justify-center p-2" dangerouslySetInnerHTML={{ __html: pro.silhouette }} /></div>
              </div>
              <div className="flex gap-1 mt-2 overflow-x-auto no-scrollbar">
                {frames.map((f, i) => <button key={i} onClick={() => setSelected(i)} className={`shrink-0 ${selected === i ? "ring-2 ring-accent rounded" : ""}`}><img src={f} alt={`f${i}`} className="h-12 w-12 object-cover rounded" /></button>)}
              </div>
              <details className="mt-3">
                <summary className="text-xs text-accent cursor-pointer">Pro checkpoints for the {pro.label}</summary>
                <ul className="mt-2 space-y-1">
                  {pro.checkpoints.map((c, i) => <li key={i} className="text-xs text-chalk/75 flex gap-2"><span className="text-accent">{i + 1}.</span>{c}</li>)}
                </ul>
              </details>
            </section>
          )}
          <div className="card p-4 mt-4">
            <p className="text-sm font-bold mb-2">Anything specific? (optional)</p>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. my contact point, footwork, balance" className="w-full card px-4 py-3 bg-transparent outline-none text-sm" />
            <div className="flex gap-2 mt-4">
              <button onClick={analyse} disabled={stage === "analysing"} className="btn btn-primary flex-1 py-3 disabled:opacity-50">{stage === "analysing" ? "Coach is reviewing…" : "🎾 Analyse my technique"}</button>
              <button onClick={reset} className="btn btn-ghost px-4">New clip</button>
            </div>
          </div>
          {feedback && (
            <section className="card p-4 mt-4 mb-2 animate-pop">
              <h2 className="font-bold mb-1">Coach's review</h2>
              <FeedbackView markdown={feedback} />
              <Link to="/history" className="inline-block text-xs text-accent mt-3">Saved to your history →</Link>
            </section>
          )}
        </>
      )}
      <p className="text-xs text-chalk/40 mt-3 pb-2">Frame sampling happens on your device — your video isn't uploaded. The "pro reference" is an idealised technique model, not real player footage.</p>
      <BottomNav />
    </main>
  );
}
