import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion, CompanionState } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, Profile, recordSession } from "@/lib/profile";
import { SPORTS } from "@/lib/sports";
import { callCoach } from "@/lib/api";

interface Msg { role: "user" | "assistant"; content: string }

export default function Coach() {
  const navigate = useNavigate();
  const [p, setP] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<CompanionState>("idle");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prof = loadProfile();
    if (!prof) { navigate("/", { replace: true }); return; }
    setP(prof);
    setMessages([{ role: "assistant", content: `Hey ${prof.name}! I'm your ${SPORTS[prof.sport].name} coach. Tell me what you're working on, or ask me anything.` }]);
  }, [navigate]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send() {
    if (!input.trim() || !p || busy) return;
    const next = [...messages, { role: "user" as const, content: input.trim() }];
    setMessages(next); setInput(""); setBusy(true); setState("thinking");
    try {
      const reply = await callCoach(p, next);
      setState("talking");
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      setP(recordSession(p));
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "I had trouble connecting just then — try again in a sec." }]);
    } finally { setBusy(false); setTimeout(() => setState("idle"), 1500); }
  }

  if (!p) return null;

  return (
    <main className="flex flex-col h-[100dvh] px-4 pt-5">
      <header className="flex items-center gap-3">
        <Companion state={busy ? "thinking" : state} size={56} />
        <div>
          <h1 className="font-black text-lg">Your Coach</h1>
          <p className="text-xs text-chalk/60">{SPORTS[p.sport].emoji} {SPORTS[p.sport].name} · {p.name}</p>
        </div>
      </header>
      <div ref={scroller} className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === "user" ? "ml-auto bg-accent text-baseline rounded-br-sm" : "mr-auto card rounded-bl-sm"}`}>{m.content}</div>
        ))}
        {busy && <div className="mr-auto card px-4 py-3 rounded-2xl text-sm text-chalk/60">Coach is thinking…</div>}
      </div>
      <div className="flex gap-2 pb-24 pt-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask your coach…" className="flex-1 card px-4 py-3 bg-transparent outline-none text-sm" />
        <button onClick={send} disabled={busy} className="btn btn-primary px-5 disabled:opacity-50">Send</button>
      </div>
      <BottomNav />
    </main>
  );
}
