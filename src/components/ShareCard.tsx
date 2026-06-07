import { useState } from "react";
import { BRAND } from "@/lib/brand";

export interface ShareCardData {
  headline: string;
  sub: string;
  name: string;
  sport: string;
  badge?: string;
}

function draw(data: ShareCardData): Promise<Blob | null> {
  return new Promise((resolve) => {
    const size = 1080;
    const c = document.createElement("canvas");
    c.width = size; c.height = size;
    const ctx = c.getContext("2d");
    if (!ctx) return resolve(null);

    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, "#13633a"); g.addColorStop(0.55, "#0b1f17"); g.addColorStop(1, "#07140e");
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(215,255,62,0.25)"; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(size, 0, 360, Math.PI * 0.5, Math.PI, false); ctx.stroke();

    ctx.fillStyle = "#d7ff3e"; ctx.beginPath(); ctx.arc(150, 170, 70, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(150, 170, 70, Math.PI * 0.15, Math.PI * 0.85, false); ctx.stroke();
    ctx.beginPath(); ctx.arc(150, 170, 70, Math.PI * 1.15, Math.PI * 1.85, false); ctx.stroke();

    ctx.fillStyle = "#f4f7f2"; ctx.font = "700 56px system-ui, sans-serif"; ctx.fillText(BRAND.APP_NAME, 250, 190);
    ctx.fillStyle = "rgba(244,247,242,0.6)"; ctx.font = "400 30px system-ui, sans-serif"; ctx.fillText(data.sport.toUpperCase(), 250, 232);

    if (data.badge) {
      ctx.fillStyle = "rgba(215,255,62,0.18)";
      const bw = ctx.measureText(data.badge).width + 60;
      roundRect(ctx, 80, 360, Math.max(bw, 220), 70, 35); ctx.fill();
      ctx.fillStyle = "#d7ff3e"; ctx.font = "700 34px system-ui, sans-serif"; ctx.fillText(data.badge, 120, 407);
    }

    ctx.fillStyle = "#f4f7f2"; ctx.font = "800 78px system-ui, sans-serif";
    wrapText(ctx, data.headline, 80, 540, size - 160, 88);
    ctx.fillStyle = "rgba(244,247,242,0.8)"; ctx.font = "400 40px system-ui, sans-serif";
    wrapText(ctx, data.sub, 80, 800, size - 160, 52);
    ctx.fillStyle = "rgba(244,247,242,0.55)"; ctx.font = "500 34px system-ui, sans-serif";
    ctx.fillText(`${data.name} · coached by ${BRAND.APP_NAME}`, 80, size - 70);

    c.toBlob((b) => resolve(b), "image/png", 0.95);
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(" "); let line = ""; let yy = y;
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

export function ShareCardButton({ data, label = "Share my progress" }: { data: ShareCardData; label?: string }) {
  const [busy, setBusy] = useState(false);
  async function onShare() {
    setBusy(true);
    try {
      const blob = await draw(data);
      if (!blob) return;
      const file = new File([blob], `${BRAND.APP_NAME}-progress.png`, { type: "image/png" });
      const nav = navigator as any;
      if (nav.canShare && nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: `${BRAND.APP_NAME} progress`, text: data.headline });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = file.name; a.click();
        URL.revokeObjectURL(url);
      }
    } catch { /* user cancelled */ } finally { setBusy(false); }
  }
  return (
    <button onClick={onShare} disabled={busy} className="btn btn-primary px-5 py-3 disabled:opacity-50">
      {busy ? "Creating…" : `📣 ${label}`}
    </button>
  );
}
