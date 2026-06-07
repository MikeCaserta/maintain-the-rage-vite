export async function extractFrames(file: File, count = 8, maxWidth = 640): Promise<string[]> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = url;
  video.muted = true;
  (video as any).playsInline = true;
  video.preload = "auto";

  await new Promise<void>((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error("Could not read this video file."));
  });

  const duration = isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  if (!duration) {
    URL.revokeObjectURL(url);
    throw new Error("Could not read the video length. Try a different clip.");
  }

  const start = Math.min(0.3, duration * 0.05);
  const end = Math.max(duration - 0.3, duration * 0.95);
  const span = Math.max(end - start, 0.1);
  const times: number[] = [];
  for (let i = 0; i < count; i++) {
    times.push(start + (span * i) / Math.max(count - 1, 1));
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const frames: string[] = [];

  for (const t of times) {
    await seek(video, t);
    const vw = video.videoWidth || maxWidth;
    const vh = video.videoHeight || maxWidth;
    const scale = Math.min(1, maxWidth / vw);
    canvas.width = Math.round(vw * scale);
    canvas.height = Math.round(vh * scale);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    frames.push(canvas.toDataURL("image/jpeg", 0.7));
  }

  URL.revokeObjectURL(url);
  return frames;
}

function seek(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    const onSeeked = () => { video.removeEventListener("seeked", onSeeked); resolve(); };
    video.addEventListener("seeked", onSeeked);
    video.currentTime = Math.min(time, (video.duration || time) - 0.01);
  });
}
