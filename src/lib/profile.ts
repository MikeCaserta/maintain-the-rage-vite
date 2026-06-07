import { SportId } from "./sports";

export type Intent =
  | "learn"
  | "improve"
  | "compete"
  | "professional";

export type AgeBand =
  | "6-10"
  | "11-14"
  | "15-18"
  | "19-25"
  | "26-40"
  | "40+";

export interface Profile {
  name: string;
  ageBand: AgeBand;
  intent: Intent;
  sport: SportId;
  username: string;
  password: string;
  createdAt: string;
  sessions: number;
  streak: number;
  lastActive: string | null;
  goals: string[];
  subscribed: boolean;
}

const KEY = "rally.profile.v1";
const SESSION_KEY = "rally.session.v1";

export const INTENT_LABELS: Record<Intent, string> = {
  learn: "Just starting out",
  improve: "Improve my game",
  compete: "Compete (club / pennant)",
  professional: "Go professional",
};

export const AGE_LABELS: Record<AgeBand, string> = {
  "6-10": "6–10",
  "11-14": "11–14",
  "15-18": "15–18",
  "19-25": "19–25",
  "26-40": "26–40",
  "40+": "40+",
};

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(p: Profile) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function clearProfile() {
  localStorage.removeItem(KEY);
}

export function isLoggedIn(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === "true";
}

export function startSession() {
  sessionStorage.setItem(SESSION_KEY, "true");
}

export function login(username: string, password: string): boolean {
  const p = loadProfile();
  if (!p) return false;
  if (p.username === username && p.password === password) {
    startSession();
    return true;
  }
  return false;
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function newProfile(input: {
  name: string;
  ageBand: AgeBand;
  intent: Intent;
  sport: SportId;
  username: string;
  password: string;
}): Profile {
  return {
    ...input,
    createdAt: new Date().toISOString(),
    sessions: 0,
    streak: 0,
    lastActive: null,
    goals: [],
    subscribed: false,
  };
}

export function recordSession(p: Profile): Profile {
  const today = new Date().toDateString();
  const last = p.lastActive ? new Date(p.lastActive).toDateString() : null;
  let streak = p.streak;
  if (last !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    streak = last === yesterday ? streak + 1 : 1;
  }
  const updated = { ...p, sessions: p.sessions + 1, streak, lastActive: new Date().toISOString() };
  saveProfile(updated);
  return updated;
}
