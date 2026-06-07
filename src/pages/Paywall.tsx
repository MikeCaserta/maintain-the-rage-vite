import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion } from "@/components/Companion";
import { loadProfile, saveProfile } from "@/lib/profile";

const TIERS = [
  { id: "starter", name: "Starter", price: "Free trial", blurb: "7 days. Beginner & social coaching, daily tips, basic feedback." },
  { id: "club", name: "Club", price: "$14.99/mo", blurb: "Full coaching, video/camera analysis, progress tracking.", featured: true },
  { id: "elite", name: "Elite", price: "$29.99/mo", blurb: "Everything, plus pro-level analysis, match review & parent module." },
];

export default function Paywall() {
  const navigate = useNavigate();
  const allowBypass = import.meta.env.VITE_ALLOW_TEST_BYPASS !== "false";

  function bypass() {
    const p = loadProfile();
    if (p) saveProfile({ ...p, subscribed: true });
    navigate("/dashboard", { replace: true });
  }

  return (
    <main className="flex flex-col items-center min-h-[100dvh] px-5 pt-8 gap-5">
      <Companion state="talking" size={96} message="Pick a plan to unlock your coaching — or skip it while we test." />
      <div className="w-full max-w-[380px] flex flex-col gap-3">
        {TIERS.map((t) => (
          <div key={t.id} className={`card p-4 ${t.featured ? "ring-2 ring-accent" : ""}`}>
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">{t.name}</h3>
              <span className="text-accent font-bold">{t.price}</span>
            </div>
            <p className="text-sm text-chalk/70 mt-1">{t.blurb}</p>
            <button onClick={bypass} className="btn btn-primary w-full py-3 mt-3">
              {t.id === "starter" ? "Start free trial" : `Choose ${t.name}`}
            </button>
          </div>
        ))}
      </div>
      {allowBypass && (
        <button onClick={bypass} className="btn btn-ghost w-full max-w-[380px] py-4 mt-1 border border-dashed border-accent/60">
          ⚡ Skip for testing (bypass subscription)
        </button>
      )}
      <p className="text-xs text-chalk/40 max-w-[340px] text-center pb-6">
        Test mode: the bypass button is always available until you set VITE_ALLOW_TEST_BYPASS=false in production.
      </p>
    </main>
  );
}
