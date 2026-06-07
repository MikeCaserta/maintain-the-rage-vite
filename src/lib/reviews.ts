import { SportId } from "./sports";

export interface Review {
  id: string;
  createdAt: string;
  sport: SportId;
  shot: string;
  note: string;
  thumbs: string[];
  feedback: string;
  issues: string[];
  verdict: "first" | "progressing" | "needs-work";
}

const KEY = "rally.reviews.v1";

export function loadReviews(): Review[] {
  try {
    const raw = localStorage.getItem(KEY);
    const all = raw ? (JSON.parse(raw) as Review[]) : [];
    return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  } catch {
    return [];
  }
}

export function getReview(id: string): Review | null {
  return loadReviews().find((r) => r.id === id) ?? null;
}

export function priorReviewsForShot(shot: string, limit = 2): Review[] {
  return loadReviews()
    .filter((r) => r.shot.toLowerCase() === shot.toLowerCase())
    .slice(0, limit);
}

export function saveReview(r: Review) {
  const all = loadReviews();
  all.unshift(r);
  const trimmed = all.slice(0, 60);
  try {
    localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    localStorage.setItem(KEY, JSON.stringify(trimmed.slice(0, 30)));
  }
}

export function deleteReview(id: string) {
  const all = loadReviews().filter((r) => r.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function replaceAllReviews(list: Review[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 200)));
}

export async function shrink(dataUrl: string, maxWidth = 240): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / (img.width || maxWidth));
      const c = document.createElement("canvas");
      c.width = Math.round((img.width || maxWidth) * scale);
      c.height = Math.round((img.height || maxWidth) * scale);
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.6));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
