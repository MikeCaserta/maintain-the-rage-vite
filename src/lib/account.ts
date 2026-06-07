// Simplified account layer for the Vite/SPA version.
// All data lives in localStorage — no server sync needed for Lovable hosting.
// signupServer and loginServer are no-ops that always return ok so the
// onboarding and login pages work without changes.

import { Profile } from "./profile";

export async function signupServer(_profile: Profile): Promise<{ ok: boolean; error?: string }> {
  return { ok: true };
}

export async function loginServer(_username: string, _password: string): Promise<{ ok: boolean; error?: string }> {
  return { ok: false, error: "offline" };
}

export async function logoutServer(): Promise<void> {}

export async function syncUp(): Promise<void> {}

export async function syncDown(): Promise<void> {}
