export interface AccordionPanelPose {
  dx: number;
  z: number;
  rotateY: number;
  shadeOpacity: number;
  lightOpacity: number;
}

const DEFAULT_SIGNS: readonly (1 | -1)[] = [1, -1, 1, -1];

/**
 * Computes mathematically watertight 3D transforms for a 4-panel linked zigzag
 * accordion fold where every panel's left hinge stays tethered to the previous
 * panel's right edge. The word gap before block 3 travels with block 2's hinge
 * plane so staggered folds never cause block 3 to slice into block 2.
 */
export function computeLinkedAccordionPoses(
  anglesDeg: readonly [number, number, number, number],
  restLeft: readonly [number, number, number, number],
  widths: readonly [number, number, number, number],
  wordGap: number,
  signs: readonly (1 | -1)[] = DEFAULT_SIGNS
): [AccordionPanelPose, AccordionPanelPose, AccordionPanelPose, AccordionPanelPose] {
  let curX = 0;
  let curZ = 0;

  const poses: AccordionPanelPose[] = [];

  for (let i = 0; i < 4; i += 1) {
    const deg = Math.min(90, Math.max(0, anglesDeg[i] ?? 0));
    const rad = (deg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const sign = signs[i] ?? 1;

    const rawDx = curX - restLeft[i];
    const dx = rawDx === 0 ? 0 : rawDx;
    const z = curZ === 0 ? 0 : curZ;
    const rawRotateY = sign * deg;
    const rotateY = rawRotateY === 0 ? 0 : rawRotateY;

    // Physically grounded soft Lambertian fold shading + restrained edge sheen
    const shadeOpacity = sign > 0 ? sinA * 0.38 : sinA * 0.56;
    const lightOpacity = sign > 0 ? Math.max(0, Math.sin(rad * 2)) * 0.16 : 0;

    poses.push({
      dx,
      z,
      rotateY,
      shadeOpacity,
      lightOpacity
    });

    // Advance linked hinge cursor strictly to the right edge of panel i
    curX += widths[i] * cosA;
    curZ -= sign * widths[i] * sinA;

    // Keep the inter-word gap rigidly tethered to panel 2's trailing edge plane
    if (i === 2 && wordGap > 0) {
      curX += wordGap * cosA;
      curZ -= sign * wordGap * sinA;
    }
  }

  return poses as [
    AccordionPanelPose,
    AccordionPanelPose,
    AccordionPanelPose,
    AccordionPanelPose
  ];
}
