import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import { SPORTS } from "@/lib/sports";
import { streamFocusContent } from "@/lib/api";

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/);
  if (parts.length === 1) return text;
  return <>{parts.map((p, i) => p.startsWith("**") && p.endsWith("**") ? <strong key={i} className="text-chalk font-semibold">{p.slice(2, -2)}</strong> : p)}</>;
}

function MarkdownContent({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-1">
      {text.split("\n").map((line, i) => {
        if (line.startsWith("## ")) return <h2 key={i} className="text-accent font-black text-xl mt-6 mb-1 first:mt-0">{line.slice(3)}</h2>;
        if (line.startsWith("### ")) return <h3 key={i} className="font-bold text-chalk text-base mt-4 mb-1">{line.slice(4)}</h3>;
        if (/^\*[^*]/.test(line) && line.trimEnd().endsWith("*")) return <p key={i} className="text-chalk/50 text-sm italic -mt-1">{line.trim().slice(1, -1)}</p>;
        if (/^\s{2,}[-*]\s/.test(line)) return <li key={i} className="ml-7 text-chalk/80 text-sm list-disc leading-relaxed">{formatInline(line.replace(/^\s+[-*]\s/, ""))}</li>;
        if (/^[-*]\s/.test(line)) return <li key={i} className="ml-3 text-chalk/90 text-sm list-disc leading-relaxed">{formatInline(line.slice(2))}</li>;
        if (line.trim() === "") return <div key={i} className="h-1" />;
        return <p key={i} className="text-chalk/80 text-sm leading-relaxed">{formatInline(line)}</p>;
      })}
    </div>
  );
}

export default function FocusArea() {
  const navigate = useNavigate();
  const { area: slug } = useParams<{ area: string }>();
  const focusAreas = SPORTS.tennis.focusAreas;
  const area = focusAreas.find((f) => f.toLowerCase().replace(/\s+/g, "-") === slug) ?? (slug ?? "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const accumulated = useRef("");

  useEffect(() => {
    let cancelled = false;
    accumulated.current = "";
    setContent("");
    setLoading(true);

    (async () => {
      try {
        for await (const chunk of streamFocusContent(area)) {
          if (cancelled) break;
          accumulated.current += chunk;
          setContent(accumulated.current);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [area]);

  return (
    <main className="px-4 pt-5 pb-28">
      <header className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate(-1)} className="text-chalk/60 hover:text-chalk text-2xl leading-none transition">←</button>
        <h1 className="text-2xl font-black">{area}</h1>
      </header>
      {loading && content === "" && (
        <div className="flex flex-col gap-3 animate-pulse">
          <div className="h-5 w-1/3 rounded-full bg-accent/30" />
          {[...Array(5)].map((_, i) => <div key={i} className="h-3 rounded-full bg-white/10" style={{ width: `${60 + (i % 4) * 10}%` }} />)}
          <div className="h-5 w-2/5 rounded-full bg-white/20 mt-4" />
          {[...Array(4)].map((_, i) => <div key={i + 10} className="h-3 rounded-full bg-white/10" style={{ width: `${50 + (i % 3) * 15}%` }} />)}
        </div>
      )}
      <MarkdownContent text={content} />
      {loading && content !== "" && <p className="mt-4 text-chalk/30 text-xs flex items-center gap-1"><span className="animate-pulse">●</span> Loading…</p>}
      <BottomNav />
    </main>
  );
}
