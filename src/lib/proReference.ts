export interface ProShot {
  key: string;
  label: string;
  checkpoints: string[];
  silhouette: string;
}

const stick = (inner: string) =>
  `<svg viewBox="0 0 120 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
     <line x1="0" y1="170" x2="120" y2="170" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
     <g fill="none" stroke="#d7ff3e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inner}</g>
   </svg>`;

export const PRO_SHOTS: Record<string, ProShot[]> = {
  tennis: [
    {
      key: "forehand",
      label: "Forehand",
      checkpoints: [
        "Unit turn early: shoulders and hips rotate back as a unit, racket taken back with the off-hand on the throat.",
        "Loaded base: knees flexed, weight on the outside leg, balanced and low.",
        "Lag then drive: racket lags behind the hand, then the kinetic chain fires legs → hips → torso → arm.",
        "Contact out in front and to the side, around waist/hip height, wrist firm, eyes on the contact point.",
        "Long follow-through across the body, finishing over the shoulder; recover balance to the middle.",
      ],
      silhouette: stick(`<circle cx="60" cy="34" r="12"/><line x1="60" y1="46" x2="60" y2="100"/><line x1="60" y1="60" x2="92" y2="44"/><line x1="92" y1="44" x2="104" y2="24"/><line x1="60" y1="60" x2="34" y2="74"/><line x1="60" y1="100" x2="44" y2="150"/><line x1="60" y1="100" x2="82" y2="148"/>`),
    },
    {
      key: "backhand",
      label: "Backhand",
      checkpoints: [
        "Early shoulder turn; on a two-hander both hands set, on a one-hander the off-hand stays on the throat.",
        "Side-on stance, weight loaded, knees bent, head still.",
        "Drive from the legs and uncoil the shoulders; keep the swing path low-to-high.",
        "Contact in front of the body, slightly further forward than the forehand, wrist stable.",
        "Full extension through the ball; one-hander finishes with the hitting arm and off-arm separating for balance.",
      ],
      silhouette: stick(`<circle cx="60" cy="34" r="12"/><line x1="60" y1="46" x2="60" y2="100"/><line x1="60" y1="60" x2="28" y2="50"/><line x1="28" y1="50" x2="14" y2="32"/><line x1="60" y1="60" x2="84" y2="74"/><line x1="60" y1="100" x2="42" y2="150"/><line x1="60" y1="100" x2="80" y2="150"/>`),
    },
    {
      key: "serve",
      label: "Serve",
      checkpoints: [
        "Relaxed stance, consistent ball toss slightly in front and to the hitting side, tossing arm stays up.",
        "Trophy position: hitting elbow up, racket dropped behind the back, knees loaded.",
        "Leg drive up into the ball; hips and shoulders rotate and the racket accelerates up to contact.",
        "Contact at full reach, pronating the forearm; body driving up and into the court.",
        "Land on the front foot inside the baseline, balanced, with a relaxed deceleration of the arm.",
      ],
      silhouette: stick(`<circle cx="60" cy="30" r="12"/><line x1="60" y1="42" x2="60" y2="100"/><line x1="60" y1="54" x2="80" y2="20"/><line x1="60" y1="54" x2="40" y2="22"/><line x1="60" y1="100" x2="50" y2="150"/><line x1="60" y1="100" x2="72" y2="150"/>`),
    },
    {
      key: "volley",
      label: "Volley",
      checkpoints: [
        "Ready position with racket up, weight forward on the balls of the feet, split-step as the ball is struck.",
        "Short backswing — punch, don't swing; set the racket face early.",
        "Step in with the opposite foot to the hitting side; contact in front with a firm wrist.",
        "Slight high-to-low path for control and underspin; keep the head still.",
        "Compact finish, racket stays out front, ready to recover for the next ball.",
      ],
      silhouette: stick(`<circle cx="60" cy="34" r="12"/><line x1="60" y1="46" x2="60" y2="98"/><line x1="60" y1="58" x2="86" y2="46"/><line x1="60" y1="58" x2="40" y2="50"/><line x1="60" y1="98" x2="46" y2="148"/><line x1="60" y1="98" x2="78" y2="146"/>`),
    },
  ],
};

export function shotsForSport(sportId: string): ProShot[] {
  return PRO_SHOTS[sportId] ?? [];
}

export function findShot(sportId: string, key: string): ProShot | undefined {
  return shotsForSport(sportId).find((s) => s.key === key.toLowerCase());
}
