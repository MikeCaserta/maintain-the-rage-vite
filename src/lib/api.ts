// Direct Anthropic API calls from the browser.
// Uses dangerouslyAllowBrowser — set VITE_ANTHROPIC_API_KEY in Lovable's env settings.

import Anthropic from "@anthropic-ai/sdk";
import { buildCoachSystemPrompt } from "./coachPrompt";
import { SPORTS } from "./sports";
import { Profile } from "./profile";
import { PoseMetrics } from "./pose";

const KEY = () => import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined;
const MODEL = () => (import.meta.env.VITE_ANTHROPIC_MODEL as string) || "claude-sonnet-4-6";
const DEMO = "(Demo mode — add VITE_ANTHROPIC_API_KEY in Lovable's environment settings.)";

function client() {
  return new Anthropic({ apiKey: KEY() || "", dangerouslyAllowBrowser: true });
}

function text(resp: Anthropic.Message): string {
  return resp.content.filter((b) => b.type === "text").map((b: any) => b.text).join("\n").trim();
}

export async function callCoach(
  profile: Profile,
  messages: { role: "user" | "assistant"; content: string }[],
  parentMode?: boolean
): Promise<string> {
  if (!KEY()) return `${DEMO}\n\nHere's a quick ${SPORTS[profile.sport].name} tip: ${SPORTS[profile.sport].starterTips[0]}`;
  const sport = SPORTS[profile.sport];
  const system = buildCoachSystemPrompt({ sport, ageBand: profile.ageBand, intent: profile.intent, name: profile.name, parentMode });
  const resp = await client().messages.create({ model: MODEL(), max_tokens: 600, system, messages });
  return text(resp);
}

export async function analyzeForm(profile: Profile, metrics: PoseMetrics): Promise<string> {
  if (!KEY()) return `${DEMO}\n\nYour form looks like it has good potential! Keep working on the fundamentals.`;
  const sport = SPORTS[profile.sport];
  const system = buildCoachSystemPrompt({ sport, ageBand: profile.ageBand, intent: profile.intent, name: profile.name });
  const content = `Analyse these pose metrics and give specific ${sport.name} technique feedback:\n${JSON.stringify(metrics, null, 2)}\n\nFocus on: ${sport.analysisCues.join(", ")}. Be specific and actionable in 2–4 sentences.`;
  const resp = await client().messages.create({ model: MODEL(), max_tokens: 400, system, messages: [{ role: "user", content }] });
  return text(resp);
}

export async function analyzeVideo(
  profile: Profile,
  frames: string[],
  note: string,
  shot: string,
  proCheckpoints: string[],
  prior: { createdAt: string; issues: string[]; feedbackSummary: string }[]
): Promise<{ feedback: string; verdict: string }> {
  if (!KEY()) return { feedback: `${DEMO}\n\nGreat clip! I can see you're working hard on your ${shot}.`, verdict: "first" };
  const sport = SPORTS[profile.sport];
  const system = buildCoachSystemPrompt({ sport, ageBand: profile.ageBand, intent: profile.intent, name: profile.name });

  const priorBlock = prior.length
    ? `\n\nPRIOR REVIEWS OF THIS SHOT:\n${prior.map((p, i) => `Review ${i + 1} (${p.createdAt.slice(0, 10)}): ${p.feedbackSummary}`).join("\n")}`
    : "";

  const content = [
    { type: "text" as const, text: `Analyse this ${shot} technique from ${sport.name}. ${note ? `Athlete's note: "${note}". ` : ""}Pro checkpoints: ${proCheckpoints.join("; ")}.${priorBlock}\n\nGive structured feedback: ## What's working, ## Work on this next, ## One drill. End with a line: VERDICT: progressing | needs-work | first` },
    ...frames.slice(0, 4).map((f) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data: f.split(",")[1] } })),
  ];

  const resp = await client().messages.create({ model: MODEL(), max_tokens: 800, system, messages: [{ role: "user", content }] });
  const feedback = text(resp);
  const verdictMatch = feedback.match(/VERDICT:\s*(progressing|needs-work|first)/i);
  return { feedback, verdict: verdictMatch?.[1]?.toLowerCase() ?? "first" };
}

export async function generateSession(profile: Profile, minutes: number, focus: string): Promise<string> {
  if (!KEY()) return `${DEMO}\n\n## ${minutes}-Minute Tennis Session\n\n- **Warm-up** (10 min): dynamic stretching and footwork drills\n- **Groundstrokes** (20 min): forehand and backhand rallying\n- **Cool-down** (5 min): stretching`;
  const sport = SPORTS[profile.sport];
  const system = buildCoachSystemPrompt({ sport, ageBand: profile.ageBand, intent: profile.intent, name: profile.name });
  const content = `Build a ${minutes}-minute ${sport.name} training session${focus ? ` focusing on: ${focus}` : ""}. Structure it with warm-up, main drills, and cool-down. Use ## headings and bullet points. Keep drills practical for solo or pair practice.`;
  const resp = await client().messages.create({ model: MODEL(), max_tokens: 700, system, messages: [{ role: "user", content }] });
  return text(resp);
}

export async function analyzeProgress(
  profile: Profile,
  shot: string,
  timeline: { createdAt: string; verdict: string; issues: string[]; feedbackSummary: string }[]
): Promise<string> {
  if (!KEY()) return `${DEMO}\n\nYou've had ${timeline.length} review${timeline.length !== 1 ? "s" : ""} of your ${shot}. Keep tracking — trends become clearer over time!`;
  const sport = SPORTS[profile.sport];
  const system = buildCoachSystemPrompt({ sport, ageBand: profile.ageBand, intent: profile.intent, name: profile.name });
  const content = `Analyse ${profile.name}'s ${shot} progress over ${timeline.length} review(s). Timeline (oldest to newest):\n${timeline.map((r, i) => `${i + 1}. ${r.createdAt.slice(0, 10)}: ${r.verdict} — ${r.issues.join(", ")} — ${r.feedbackSummary}`).join("\n")}\n\nGive a coach's summary: what's improved, what's a persistent pattern, what to focus on next. Be direct and encouraging.`;
  const resp = await client().messages.create({ model: MODEL(), max_tokens: 500, system, messages: [{ role: "user", content }] });
  return text(resp);
}

const FOCUS_SYSTEM = `You are a world-class tennis coach writing a comprehensive reference guide for the "Maintain The Rage" coaching app.

Produce a detailed, well-structured guide on a single tennis focus area that serves players at ALL skill levels.

Format in clean Markdown:

## Overview
What this focus area is, why it matters, and how it connects to the overall game.

## Beginner
*For players just starting out — no jargon, build the foundation.*
- **Key technique points** — 3–4 specific, actionable cues
- **Common mistakes** — 2–3 with a brief fix for each
- **Starter drill** — 1 simple drill, 3 steps max

## Intermediate
*For recreational or social players building their game.*
- **Key technique points**
- **Common mistakes**
- **Drill**

## Advanced
*For competitive club or pennant-level players.*
- **Key technique points**
- **Common mistakes**
- **Drill**

## Elite
*For players with professional or world-class ambitions — marginal gains territory.*
- **Key technique points**
- **Common mistakes**
- **Drill**

Be specific, practical, and honest. Use the language of real tennis coaching.`;

export async function* streamFocusContent(area: string): AsyncGenerator<string> {
  if (!KEY()) {
    yield `## Overview\n\n(Demo mode — add VITE_ANTHROPIC_API_KEY to see the full coaching guide for **${area}**.)\n\n## Beginner\n\nConnect your API key and this page will fill with level-by-level technique, common mistakes, and drills.\n`;
    return;
  }
  const stream = client().messages.stream({
    model: MODEL(),
    max_tokens: 2000,
    system: FOCUS_SYSTEM,
    messages: [{ role: "user", content: `Write the comprehensive guide for: ${area}` }],
  });
  for await (const chunk of stream) {
    if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
      yield chunk.delta.text;
    }
  }
}
