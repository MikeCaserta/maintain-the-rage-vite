export type SportId = "tennis";

export interface Sport {
  id: SportId;
  name: string;
  emoji: string;
  status: "live" | "coming-soon";
  color: string;
  focusAreas: string[];
  starterTips: string[];
  analysisCues: string[];
}

export const SPORTS: Record<SportId, Sport> = {
  tennis: {
    id: "tennis",
    name: "Tennis",
    emoji: "🎾",
    status: "live",
    color: "#1f8a4c",
    focusAreas: [
      "Forehand",
      "Backhand",
      "Serve",
      "Volley",
      "Footwork",
      "Return",
      "Match strategy",
      "Headspace",
    ],
    starterTips: [
      "Split-step as your opponent strikes the ball — it shaves a tenth of a second off every reaction.",
      "On the serve, keep your toss consistent. A repeatable toss is the foundation of a repeatable serve.",
      "Recover to the middle after every shot. Court position wins more points than power.",
    ],
    analysisCues: [
      "racket preparation and shoulder turn",
      "kinetic chain from legs to hips to torso to arm",
      "contact point in front of the body",
      "follow-through and balance after contact",
      "footwork: split-step, recovery, and base width",
    ],
  },
};

export const SPORT_LIST = Object.values(SPORTS);
