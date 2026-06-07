import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion } from "@/components/Companion";
import { login, clearProfile, loadProfile } from "@/lib/profile";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const profile = loadProfile();

  async function handleLogin() {
    setBusy(true);
    setError("");
    if (login(username.trim(), password)) {
      navigate("/dashboard", { replace: true });
      return;
    }
    setError("Incorrect username or password.");
    setBusy(false);
  }

  function handleReset() {
    if (confirm("This will erase your profile and start over. Are you sure?")) {
      clearProfile();
      navigate("/onboarding", { replace: true });
    }
  }

  return (
    <main className="flex flex-col items-center min-h-[100dvh] px-5 pt-16 gap-6">
      <Companion state="talking" size={110} message={`Welcome back${profile?.name ? ", " + profile.name : ""}! Log in to continue.`} />
      <div className="w-full max-w-[360px] flex flex-col gap-4">
        <input autoFocus value={username} onChange={(e) => { setUsername(e.target.value); setError(""); }} placeholder="Username" autoCapitalize="none" autoCorrect="off" className="card px-4 py-4 text-lg bg-transparent outline-none" />
        <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} onKeyDown={(e) => e.key === "Enter" && handleLogin()} placeholder="Password" className="card px-4 py-4 text-lg bg-transparent outline-none" />
        {error && <p className="text-red-400 text-sm px-1">{error}</p>}
        <button disabled={!username.trim() || !password || busy} onClick={handleLogin} className="btn btn-primary py-4 disabled:opacity-40">
          {busy ? "Logging in…" : "Log in"}
        </button>
      </div>
      <button onClick={handleReset} className="text-xs text-chalk/40 underline mt-4">Start over (reset profile)</button>
    </main>
  );
}
