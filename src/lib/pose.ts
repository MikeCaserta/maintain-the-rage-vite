export interface Pt { x: number; y: number; z: number; visibility?: number }

export interface PoseMetrics {
  elbowAngleHit: number | null;
  kneeFlexHit: number | null;
  hipShoulderRotation: number | null;
  contactPointX: number | null;
  followThroughHeight: number | null;
}

export const POSE_CONNECTIONS: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24], [23, 25], [24, 26],
  [25, 27], [26, 28],
];

function angle(a: Pt, b: Pt, c: Pt): number {
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const cross = Math.abs(ab.x * cb.y - ab.y * cb.x);
  return (Math.atan2(cross, dot) * 180) / Math.PI;
}

export function computeMetrics(lm: Pt[]): PoseMetrics | null {
  if (lm.length < 29) return null;
  const [lShoulder, rShoulder, lElbow, rElbow, lWrist, rWrist, lHip, rHip, lKnee, rKnee] =
    [lm[11], lm[12], lm[13], lm[14], lm[15], lm[16], lm[23], lm[24], lm[25], lm[26]];

  const rightElbow = angle(rShoulder, rElbow, rWrist);
  const leftKnee = angle(lHip, lKnee, lm[27]);
  const hipRot = Math.abs(lHip.x - rHip.x) * 100;
  const shoulderRot = Math.abs(lShoulder.x - rShoulder.x) * 100;

  return {
    elbowAngleHit: rightElbow,
    kneeFlexHit: leftKnee,
    hipShoulderRotation: Math.abs(hipRot - shoulderRot),
    contactPointX: rWrist.x,
    followThroughHeight: rWrist.y < rShoulder.y ? rShoulder.y - rWrist.y : null,
  };
}
