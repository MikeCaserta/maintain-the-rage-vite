import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Companion } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile } from "@/lib/profile";
import { deleteReview, getReview, Review } from "@/lib/reviews";
import { FeedbackView } from "./Upload";
import { ShareCardButton } from "@/components/ShareCard";
import { SPORTS } from "@/lib/sports";

const VERDICT_LABEL: Record<Review["verdict"], string> = {
  progressing: "Progressing 🚀",
  "needs-work": "Working on it 💪",
  first: "New baseline 🎯",
};

export default function HistoryDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [review, setReview] = useState<Review | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!loadProfile()) { navigate("/", { replace: true }); return; }
    const r = getReview(id ?? "");
    if (!r) setMissing(true);
    else setReview(r);
  }, [id, navigate]);

  function remove() { deleteReview(id ?? ""); navigate("/history", { replace: true }); }

  if (missing) return (
    <main className="px-4 pt-10 text-center">
      <p className="text-chalk/70">That review wasn't found.</p>
      <Link to="/history" className="btn btn-primary inline-block px-6 py-3 mt-4">Back to history</Link>
      <BottomNav />
    </main>
  );

  if (!review) return null;

  return (
    <main className="px-4 pt-5">
      <header className="flex items-center gap-3">
        <Companion state="talking" size={56} />
        <div>
          <h1 className="font-black text-lg">{review.shot} review</h1>
          <p className="text-xs text-chalk/60">{new Date(review.createdAt).toLocaleString()}</p>
        </div>
      </header>
      {review.thumbs.length > 0 && (
        <section className="card p-3 mt-4">
          <div className="grid grid-cols-4 gap-2">
            {review.thumbs.map((t, i) => <img key={i} src={t} alt={`frame ${i + 1}`} className="rounded-lg w-full object-cover aspect-square" />)}
          </div>
          {review.note && <p className="text-xs text-chalk/55 mt-2">Focus: {review.note}</p>}
        </section>
      )}
      <section className="card p-4 mt-4 mb-2"><FeedbackView markdown={review.feedback} /></section>
      <div className="mb-3">
        <ShareCardButton data={{ headline: `${review.shot}: ${VERDICT_LABEL[review.verdict]}`, sub: review.issues[0] || "Working on my technique with my AI coach.", name: loadProfile()?.name || "Player", sport: SPORTS[review.sport]?.name || "Tennis", badge: VERDICT_LABEL[review.verdict] }} />
      </div>
      <div className="flex gap-2 mb-2">
        <Link to="/upload" className="btn btn-ghost flex-1 py-3 text-center">Record another</Link>
        <button onClick={remove} className="btn btn-ghost px-4 text-red-300">Delete</button>
      </div>
      <BottomNav />
    </main>
  );
}
