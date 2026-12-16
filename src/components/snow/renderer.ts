import { clamp } from "../../utils/math";

import { advance, createFlake, type Flake } from "./physics";

const maxStepSeconds = 0.05;
const density = { pixelsPerFlake: 28_000, min: 10, max: 60 };

// gradient stops from sharpest to softest
const spriteFocus = [0.65, 0.5, 0.35, 0.15];

function wrap(position: number, length: number, radius: number) {
  if (position > length + radius) {
    return -radius;
  }

  return position < -radius ? length + radius : position;
}

function createSprite(color: string, focus: number) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;

  const context = sprite.getContext("2d")!;
  const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);

  gradient.addColorStop(0, color);
  gradient.addColorStop(focus, color);
  gradient.addColorStop(1, "transparent");

  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);

  return sprite;
}

export function startSnow(canvas: HTMLCanvasElement | null) {
  const context = canvas?.getContext("2d");

  if (!canvas || !context) {
    return;
  }

  const theme = matchMedia("(prefers-color-scheme: dark)");

  const flakes: Flake[] = [];
  let sprites: HTMLCanvasElement[] = [];

  // measured in css pixels
  let width = 0;
  let height = 0;

  let frameId = 0;
  let previousTimestamp = 0;
  let simulationTime = 0;

  const draw = (elapsedSeconds: number) => {
    simulationTime += elapsedSeconds;
    // clear in device pixels to cover any rounding at the edges
    context.clearRect(0, 0, canvas.width, canvas.height);

    for (const flake of flakes) {
      advance(flake, simulationTime, elapsedSeconds);

      const { diameter } = flake;
      const radius = diameter / 2;

      flake.x = wrap(flake.x, width, radius);
      flake.y = wrap(flake.y, height, radius);

      const blur = Math.min(sprites.length - 1, Math.floor(flake.defocus * sprites.length));
      const sprite = sprites[blur]!;

      context.drawImage(sprite, flake.x - radius, flake.y - radius, diameter, diameter);
    }
  };

  function tick(now: number) {
    const elapsedSeconds = clamp((now - previousTimestamp) / 1000, 0, maxStepSeconds);
    previousTimestamp = now;

    draw(elapsedSeconds);
    frameId = requestAnimationFrame(tick);
  }

  const refresh = () => {
    cancelAnimationFrame(frameId);

    width = canvas.clientWidth;
    height = canvas.clientHeight;

    if (!width || !height) {
      return;
    }

    const pixelRatio = devicePixelRatio;

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    // resizing the canvas resets its transform
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const { color } = getComputedStyle(canvas);
    sprites = spriteFocus.map((focus) => createSprite(color, focus));

    const count = clamp(
      Math.round((width * height) / density.pixelsPerFlake),
      density.min,
      density.max,
    );

    while (flakes.length < count) {
      flakes.push(createFlake(width, height));
    }

    flakes.length = count;

    draw(0);

    previousTimestamp = performance.now();
    frameId = requestAnimationFrame(tick);
  };

  const observer = new ResizeObserver(refresh);
  observer.observe(canvas);

  theme.addEventListener("change", refresh);

  refresh();

  return () => {
    cancelAnimationFrame(frameId);
    observer.disconnect();

    theme.removeEventListener("change", refresh);
  };
}
