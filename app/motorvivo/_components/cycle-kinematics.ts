import { strokes } from "../content.ts";

export const CRANK_CX = 210;
export const CRANK_CY = 360;
export const CRANK_R = 58;
export const ROD_L = 174;

const VALVE_OPEN_END = 180;
const EXHAUST_OPEN_START = 540;
const SPARK_START = 355;
const SPARK_END = 375;

const toRad = (deg: number) => (deg * Math.PI) / 180;

export function crankPin(theta: number) {
  const rad = toRad(theta);
  return {
    x: CRANK_CX + CRANK_R * Math.sin(rad),
    y: CRANK_CY - CRANK_R * Math.cos(rad),
  };
}

export function pistonPinY(theta: number) {
  const rad = toRad(theta);
  const s = Math.sin(rad);
  const c = Math.cos(rad);
  return CRANK_CY - (CRANK_R * c + Math.sqrt(ROD_L * ROD_L - CRANK_R * CRANK_R * s * s));
}

export function cycleState(theta: number) {
  const strokeIndex = Math.floor(theta / 180) % 4;
  const phase = theta % 180;
  const intakeLift = theta > 0 && theta < VALVE_OPEN_END ? Math.sin((Math.PI * phase) / 180) : 0;
  const exhaustLift =
    theta > EXHAUST_OPEN_START && theta < 720 ? Math.sin((Math.PI * phase) / 180) : 0;
  const spark =
    theta >= SPARK_START && theta <= SPARK_END
      ? Math.sin((Math.PI * (theta - SPARK_START)) / (SPARK_END - SPARK_START))
      : 0;

  return {
    stroke: strokes[strokeIndex],
    strokeIndex,
    intakeLift,
    exhaustLift,
    spark,
    pinY: pistonPinY(theta),
  };
}
