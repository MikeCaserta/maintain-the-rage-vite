import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion } from "@/components/Companion";
import { BRAND } from "@/lib/brand";
import { loadProfile, isLoggedIn } from "@/lib/profile";

export default function Splash() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = loadProfile();
    const t = setTimeout(() => {
      if (p && isLoggedIn()) navigate("/dashboard", { replace: true });
      else if (p) navigate("/login", { replace: true });
      else setReady(true);
    }, 900);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <main className="flex flex-col items-center justify-center min-h-[100dvh] px-6 text-center gap-6">
      <Companion state="celebrate" size={150} />
      <div>
        <h1 className="text-4xl font-black tracking-tight">{BRAND.APP_NAME}</h1>
        <p className="text-chalk/70 mt-2">{BRAND.TAGLINE}</p>
      </div>
      {ready && (
        <button onClick={() => navigate("/onboarding")} className="btn btn-primary px-8 py-4 text-lg animate-pop">
          Get started
        </button>
      )}
      {!ready && <p className="text-chalk/40 text-sm">Warming up…</p>}
    </main>
  );
}
