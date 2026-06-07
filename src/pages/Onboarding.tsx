import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion, CompanionState } from "@/components/Companion";
import { AGE_LABELS, AgeBand, INTENT_LABELS, Intent, newProfile, saveProfile, startSession } from "@/lib/profile";
import { SPORT_LIST, SportId } from "@/lib/sports";
import { signupServer } from "@/lib/account";

type Step = 0 | 1 | 2 | 3 | 4;

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(0);
  const [name, setName] = useState("");
  const [ageBand, setAgeBand] = useState<AgeBand | null>(null);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [sport, setSport] = useState<SportId | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const prompts: Record<Step, { text: string; state: CompanionState }> = {
    0: { text: "Hey! I'm Rae, your coach. What should I call you?", state: "talking" },
    1: { text: `Nice to meet you${name ? ", " + name : ""}! How old are you?`, state: "talking" },
    2: { text: "What brings you here? Be honest — it shapes how I coach you.", state: "thinking" },
    3: { text: "Pick your sport. Let's get to work!", state: "celebrate" },
    4: { text: "Last step — create a login so you can always come back.", state: "talking" },
  };

  async function finish() {
    if (!ageBand || !intent || !sport) return;
    if (password !== confirmPassword) { setPasswordError("Passwords don't match."); return; }
    if (password.length < 6) { setPasswordError("Password must be at least 6 characters."); return; }
    const p = newProfile({ name: name.trim() || "Champ", ageBand, intent, sport, username: username.trim(), password });
    saveProfile(p);
    startSession();
    const result = await signupServer(p);
    if (!result.ok && result.error && result.error !== "offline") { setPasswordError(result.error); return; }
    navigate("/paywall", { replace: true });
  }

  return (
    <main className="flex flex-col items-center min-h-[100dvh] px-5 pt-10 gap-6">
      <Companion state={prompts[step].state} size={110} message={prompts[step].text} />
      <div className="flex gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-2 w-2 rounded-full ${i <= step ? "bg-accent" : "bg-white/20"}`} />
        ))}
      </div>
      <div className="w-full max-w-[360px] flex-1">
        {step === 0 && (
          <div className="flex flex-col gap-4">
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="card px-4 py-4 text-lg bg-transparent outline-none" />
            <button disabled={!name.trim()} onClick={() => setStep(1)} className="btn btn-primary py-4 disabled:opacity-40">Continue</button>
          </div>
        )}
        {step === 1 && (
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(AGE_LABELS) as AgeBand[]).map((a) => (
              <button key={a} onClick={() => { setAgeBand(a); setStep(2); }} className={`card py-5 text-lg font-bold ${ageBand === a ? "ring-2 ring-accent" : ""}`}>{AGE_LABELS[a]}</button>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="flex flex-col gap-3">
            {(Object.keys(INTENT_LABELS) as Intent[]).map((i) => (
              <button key={i} onClick={() => { setIntent(i); setStep(3); }} className={`card py-4 px-4 text-left text-lg ${intent === i ? "ring-2 ring-accent" : ""}`}>{INTENT_LABELS[i]}</button>
            ))}
          </div>
        )}
        {step === 3 && (
          <div className="flex flex-col gap-3">
            {SPORT_LIST.map((s) => (
              <button key={s.id} disabled={s.status === "coming-soon"} onClick={() => { setSport(s.id); setStep(4); }} className={`card py-4 px-4 flex items-center justify-between text-lg ${s.status === "coming-soon" ? "opacity-50" : ""} ${sport === s.id ? "ring-2 ring-accent" : ""}`}>
                <span className="flex items-center gap-3"><span className="text-2xl">{s.emoji}</span>{s.name}</span>
                {s.status === "coming-soon" && <span className="text-xs text-chalk/60">Coming soon</span>}
              </button>
            ))}
          </div>
        )}
        {step === 4 && (
          <div className="flex flex-col gap-4">
            <input autoFocus value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" autoCapitalize="none" autoCorrect="off" className="card px-4 py-4 text-lg bg-transparent outline-none" />
            <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setPasswordError(""); }} placeholder="Password" className="card px-4 py-4 text-lg bg-transparent outline-none" />
            <input type="password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setPasswordError(""); }} placeholder="Confirm password" className="card px-4 py-4 text-lg bg-transparent outline-none" />
            {passwordError && <p className="text-red-400 text-sm px-1">{passwordError}</p>}
            <button disabled={!username.trim() || !password || !confirmPassword} onClick={finish} className="btn btn-primary py-4 disabled:opacity-40">Create account</button>
          </div>
        )}
      </div>
    </main>
  );
}
