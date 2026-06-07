import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion, CompanionState } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, Profile } from "@/lib/profile";
import { callCoach } from "@/lib/api";

interface Msg { role: "user" | "assistant"; content: string }

const PROMPTS = [
  "How do I support my child without adding pressure?",
  "My child lost a big match — what do I say in the car home?",
  "How do I know when to step back?",
  "My child wants to quit. What should I do?",
];

export default function Parent() {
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
    setMessages([{ role: "assistant", content: "Welcome to the Parent Guide. Being a supportive sporting parent is one of the biggest factors in whether a young athlete keeps loving their sport. Ask me anything, or tap a question below." }]);
  }, [navigate]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || !p || busy) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next); setInput(""); setBusy(true); setState("thinking");
    try {
      const reply = await callCoach(p, next, true);
      setState("talking");
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Connection issue — try again." }]);
    } finally { setBusy(false); setTimeout(() => setState("idle"), 1500); }
  }

  if (!p) return null;

  return (
    <main className="flex flex-col h-[100dvh] px-4 pt-5">
      <header className="flex items-center gap-3">
        <Companion state={state} size={56} />
        <div>
          <h1 className="font-black text-lg">Parent Guide</h1>
          <p className="text-xs text-chalk/60">Positive sporting parenting</p>
        </div>
      </header>
      <div ref={scroller} className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === "user" ? "ml-auto bg-accent text-baseline rounded-br-sm" : "mr-auto card rounded-bl-sm"}`}>{m.content}</div>
        ))}
        {busy && <div className="mr-auto card px-4 py-3 rounded-2xl text-sm text-chalk/60">Thinking…</div>}
        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {PROMPTS.map((q) => <button key={q} onClick={() => send(q)} className="text-xs card px-3 py-2 text-left">{q}</button>)}
          </div>
        )}
      </div>
      <div className="flex gap-2 pb-24 pt-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask the parent guide…" className="flex-1 card px-4 py-3 bg-transparent outline-none text-sm" />
        <button onClick={() => send()} disabled={busy} className="btn btn-primary px-5 disabled:opacity-50">Send</button>
      </div>
      <BottomNav />
    </main>
  );
}
