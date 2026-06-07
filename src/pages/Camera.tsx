import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Companion, CompanionState } from "@/components/Companion";
import { BottomNav } from "@/components/BottomNav";
import { loadProfile, Profile, recordSession } from "@/lib/profile";
import { SPORTS } from "@/lib/sports";
import { computeMetrics, PoseMetrics, POSE_CONNECTIONS, Pt } from "@/lib/pose";
import { analyzeForm } from "@/lib/api";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

export default function Camera() {
  const navigate = useNavigate();
  const [p, setP] = useState<Profile | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landmarkerRef = useRef<any>(null);
  const rafRef = useRef<number>(0);
  const latestLm = useRef<Pt[] | null>(null);

  const [status, setStatus] = useState<"idle" | "loading" | "live" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [analysing, setAnalysing] = useState(false);
  const [feedback, setFeedback] = useState<string>("");
  const [companion, setCompanion] = useState<CompanionState>("idle");

  useEffect(() => {
    const prof = loadProfile();
    if (!prof) navigate("/", { replace: true });
    else setP(prof);
    return () => stop();
  }, []);

  async function start() {
    setStatus("loading"); setErrMsg("");
    try {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(WASM);
      landmarkerRef.current = await vision.PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" }, runningMode: "VIDEO", numPoses: 1 });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setStatus("live"); setCompanion("watching"); loop();
    } catch (e: any) {
      setStatus("error");
      setErrMsg(e?.name === "NotAllowedError" ? "Camera permission was blocked. Allow camera access and try again." : "Couldn't start the camera/analysis. Make sure you're on https or localhost.");
    }
  }

  function loop() {
    const video = videoRef.current; const canvas = canvasRef.current; const lmk = landmarkerRef.current;
    if (!video || !canvas || !lmk) return;
    const ctx = canvas.getContext("2d")!;
    canvas.width = video.videoWidth || 640; canvas.height = video.videoHeight || 480;
    const result = lmk.detectForVideo(video, performance.now());
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (result.landmarks && result.landmarks[0]) {
      const lm: Pt[] = result.landmarks[0]; latestLm.current = lm;
      ctx.strokeStyle = "#d7ff3e"; ctx.lineWidth = 4;
      for (const [a, b] of POSE_CONNECTIONS) {
        ctx.beginPath(); ctx.moveTo(lm[a].x * canvas.width, lm[a].y * canvas.height);
        ctx.lineTo(lm[b].x * canvas.width, lm[b].y * canvas.height); ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      for (const pt of lm) { ctx.beginPath(); ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 4, 0, Math.PI * 2); ctx.fill(); }
    }
    rafRef.current = requestAnimationFrame(loop);
  }

  function stop() {
    cancelAnimationFrame(rafRef.current);
    const stream = videoRef.current?.srcObject as MediaStream | undefined;
    stream?.getTracks().forEach((t) => t.stop());
  }

  async function analyse() {
    if (!p || !latestLm.current) return;
    const metrics: PoseMetrics | null = computeMetrics(latestLm.current);
    if (!metrics) return;
    setAnalysing(true); setCompanion("thinking"); setFeedback("");
    try {
      const fb = await analyzeForm(p, metrics);
      setFeedback(fb); setCompanion("talking");
      setP(recordSession(p));
    } catch { setFeedback("Connection issue — try again."); }
    finally { setAnalysing(false); setTimeout(() => setCompanion("watching"), 1500); }
  }

  if (!p) return null;
  const sport = SPORTS[p.sport];

  return (
    <main className="px-4 pt-5">
      <header className="flex items-center gap-3">
        <Companion state={companion} size={56} />
        <div>
          <h1 className="font-black text-lg">Form Analysis</h1>
          <p className="text-xs text-chalk/60">{sport.emoji} {sport.name} · stand back so I can see you</p>
        </div>
      </header>
      <div className="relative mt-4 rounded-2xl overflow-hidden bg-black/40 aspect-[4/3]">
        <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" />
        {status !== "live" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6">
            {status === "loading" ? <p className="text-chalk/80">Loading the analyser…</p>
              : status === "error" ? <p className="text-red-300 text-sm">{errMsg}</p>
              : <p className="text-chalk/70 text-sm">Tap start, allow the camera, and stand 2–3 m back with your whole body visible.</p>}
            {status !== "loading" && <button onClick={start} className="btn btn-primary px-6 py-3">{status === "error" ? "Try again" : "Start camera"}</button>}
          </div>
        )}
      </div>
      {status === "live" && (
        <div className="flex gap-2 mt-3">
          <button onClick={analyse} disabled={analysing} className="btn btn-primary flex-1 py-3 disabled:opacity-50">{analysing ? "Analysing…" : "📸 Capture & analyse my form"}</button>
          <button onClick={() => { stop(); setStatus("idle"); setCompanion("idle"); }} className="btn btn-ghost px-4">Stop</button>
        </div>
      )}
      {feedback && (
        <section className="card p-4 mt-4 mb-2 animate-pop">
          <h2 className="font-bold mb-1">Coach's feedback</h2>
          <p className="text-sm text-chalk/85 leading-relaxed whitespace-pre-wrap">{feedback}</p>
        </section>
      )}
      <p className="text-xs text-chalk/40 mt-3 pb-2">Analysis runs on-device (your video never leaves your phone). Only anonymous joint angles are sent to generate coaching feedback.</p>
      <BottomNav />
    </main>
  );
}
