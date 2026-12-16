import { lerp } from "../../utils/math";

const gravity = 9.81;
const windSpeed = 0.24;
const turbulence = 0.55;
const eddySizeMetres = 4;
const windPixelsPerMetre = 40;
const focalDepth = 0.55;

const broadCurrent = { rateX: 0.36, rateY: -0.21 };
const fineCurrent = { rateX: -0.59, rateY: 0.83, scale: 2.7, strength: 0.4 };

// positions are screen pixels, velocities are metres per second
export function createFlake(width: number, height: number) {
  // depth drives size, parallax speed and blur
  const depth = Math.random();
  const responseTime = lerp(0.065, 0.14, Math.random());

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: 0,
    vy: gravity * responseTime,
    diameter: lerp(4, 11, depth),
    pixelsPerMetre: lerp(24, 52, depth),
    defocus: Math.abs(depth - focalDepth) / Math.max(focalDepth, 1 - focalDepth),
    responseTime,
    phase: Math.random() * Math.PI * 2,
    flutterHz: lerp(2, 3.5, Math.random()),
  };
}

export type Flake = ReturnType<typeof createFlake>;

export function advance(flake: Flake, simulationTime: number, elapsedSeconds: number) {
  const x = (flake.x / windPixelsPerMetre - windSpeed * simulationTime) / eddySizeMetres;
  const y = flake.y / windPixelsPerMetre / eddySizeMetres;

  // superpose two moving, divergence-free currents shared by nearby flakes
  const broadX = x + broadCurrent.rateX * simulationTime;
  const broadY = y + broadCurrent.rateY * simulationTime;
  const fineX = fineCurrent.scale * x + fineCurrent.rateX * simulationTime;
  const fineY = fineCurrent.scale * y + fineCurrent.rateY * simulationTime;

  const drift =
    Math.sin(broadX) * Math.cos(broadY) + fineCurrent.strength * Math.sin(fineX) * Math.cos(fineY);
  const lift =
    Math.cos(broadX) * Math.sin(broadY) + fineCurrent.strength * Math.cos(fineX) * Math.sin(fineY);

  const { responseTime, pixelsPerMetre } = flake;
  const phase = simulationTime * flake.flutterHz * 2 * Math.PI + flake.phase;

  const targetX = windSpeed + turbulence * drift + responseTime * Math.sin(phase);
  const targetY = -turbulence * lift + responseTime * (gravity + 0.6 * Math.cos(2 * phase));

  // integrate linear drag over the step, holding local air velocity constant
  const gain = -Math.expm1(-elapsedSeconds / responseTime);
  const carry = responseTime * gain;

  flake.x += pixelsPerMetre * (targetX * elapsedSeconds + (flake.vx - targetX) * carry);
  flake.y += pixelsPerMetre * (targetY * elapsedSeconds + (flake.vy - targetY) * carry);

  flake.vx += (targetX - flake.vx) * gain;
  flake.vy += (targetY - flake.vy) * gain;
}
