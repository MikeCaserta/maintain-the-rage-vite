import { useEffect, useState } from "react";

export type CompanionState = "idle" | "talking" | "celebrate" | "thinking" | "watching";

export function Companion({ state = "idle", size = 120, message }: { state?: CompanionState; size?: number; message?: string }) {
  const [mouthOpen, setMouthOpen] = useState(false);

  useEffect(() => {
    if (state !== "talking") { setMouthOpen(false); return; }
    const id = setInterval(() => setMouthOpen((m) => !m), 180);
    return () => clearInterval(id);
  }, [state]);

  const bob = state === "celebrate" || state === "idle" || state === "talking" ? "animate-bouncey" : "";
  const eyeShift = state === "watching" ? 3 : state === "thinking" ? -2 : 0;
  const eyeY = state === "thinking" ? -2 : 0;

  return (
    <div className="flex flex-col items-center select-none">
      <div className={bob} style={{ width: size, height: size }}>
        <svg viewBox="0 0 120 120" width={size} height={size} aria-label="Coach companion">
          <ellipse cx="60" cy="112" rx="28" ry="6" fill="rgba(0,0,0,0.35)" />
          <circle cx="60" cy="60" r="46" fill="#d7ff3e" stroke="#bfe92f" strokeWidth="2" />
          <path d="M22 38 Q60 60 22 82" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
          <path d="M98 38 Q60 60 98 82" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
          <g className={state === "celebrate" ? "" : "animate-blink"} style={{ transformOrigin: "60px 52px" }}>
            <circle cx={48 + eyeShift} cy={52 + eyeY} r="7" fill="#0b1f17" />
            <circle cx={72 + eyeShift} cy={52 + eyeY} r="7" fill="#0b1f17" />
            <circle cx={50 + eyeShift} cy={50 + eyeY} r="2.2" fill="#fff" />
            <circle cx={74 + eyeShift} cy={50 + eyeY} r="2.2" fill="#fff" />
          </g>
          {state === "thinking" && <path d="M42 40 L54 38" stroke="#0b1f17" strokeWidth="2.5" strokeLinecap="round" />}
          {state === "celebrate" ? (
            <path d="M46 72 Q60 88 74 72" fill="#0b1f17" />
          ) : mouthOpen ? (
            <ellipse cx="60" cy="74" rx="8" ry="6" fill="#0b1f17" />
          ) : (
            <path d="M50 74 Q60 82 70 74" fill="none" stroke="#0b1f17" strokeWidth="3" strokeLinecap="round" />
          )}
          {state === "celebrate" && (
            <>
              <circle cx="40" cy="68" r="4" fill="#ff7a7a" opacity="0.7" />
              <circle cx="80" cy="68" r="4" fill="#ff7a7a" opacity="0.7" />
            </>
          )}
        </svg>
      </div>
      {message && (
        <div className="card animate-pop mt-3 px-4 py-3 text-sm text-chalk/90 max-w-[300px] text-center">{message}</div>
      )}
    </div>
  );
}
