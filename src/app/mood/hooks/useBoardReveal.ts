"use client";

import { useEffect, useState, type RefObject } from "react";

import { afterNextPaint } from "../../../utils/animation-frame";

const MAX_BOARD_IMAGE_WAIT_MS = 5000;
const MAX_THUMBNAIL_WAIT_MS = 5000;
const LOADING_LABEL_DELAY_MS = 100;
const STAGGER_INTERVAL_MS = 40;

type RevealState = "pending" | "loading" | "staggering" | "shown";

interface UseBoardRevealOptions {
  viewportRef: RefObject<HTMLElement | null>;
  surfaceRef: RefObject<HTMLElement | null>;
  minimapContentRef: RefObject<HTMLElement | null>;
}

export default function useBoardReveal({
  viewportRef,
  surfaceRef,
  minimapContentRef,
}: UseBoardRevealOptions) {
  const [revealState, setRevealState] = useState<RevealState>("pending");
  const [minimapImagesReady, setMinimapImagesReady] = useState(false);

  // wait until the board is centred before deciding which images are on screen
  useEffect(() => {
    const controller = new AbortController();

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const ready: HTMLElement[] = [];
    const pending = new Set<HTMLElement>();
    const stagger = { frameId: 0, nextReveal: 0 };

    const loadingLabel = window.setTimeout(() => setRevealState("loading"), LOADING_LABEL_DELAY_MS);

    function finish() {
      window.clearTimeout(loadingLabel);
      window.clearTimeout(deadline);
      setRevealState("shown");
    }

    // a stalled request must not block the minimap or release undecoded artwork
    const deadline = window.setTimeout(finish, MAX_BOARD_IMAGE_WAIT_MS);

    function reveal(now: number) {
      stagger.frameId = 0;

      if (now >= stagger.nextReveal || !motion.matches) {
        window.clearTimeout(loadingLabel);
        setRevealState((state) => (state === "shown" ? state : "staggering"));

        const batch = ready.splice(0, motion.matches ? 1 : ready.length);

        for (const item of batch) {
          delete item.dataset.waiting;
          pending.delete(item);
        }

        if (!pending.size) {
          finish();
        }

        // space reveals from the last frame so a slow paint cannot collapse the stagger
        stagger.nextReveal = now + STAGGER_INTERVAL_MS;
      }

      if (ready.length) {
        stagger.frameId = requestAnimationFrame(reveal);
      }
    }

    const cancelImagePreparation = afterNextPaint(() => {
      const viewport = viewportRef.current?.getBoundingClientRect();
      const surface = surfaceRef.current;

      if (!viewport || !surface) {
        return;
      }

      const items = getVisibleItems(surface, viewport);

      if (!items.length) {
        finish();
      }

      for (const item of items) {
        pending.add(item);
        item.dataset.waiting = "";

        const image = item.querySelector("img");

        if (image) {
          image.loading = "eager";
        }

        void (image ? waitForImage(image, controller.signal) : Promise.resolve()).then(() => {
          if (controller.signal.aborted) {
            return;
          }

          ready.push(item);

          if (!stagger.frameId) {
            stagger.frameId = requestAnimationFrame(reveal);
          }
        });
      }
    });

    return () => {
      controller.abort();

      window.clearTimeout(loadingLabel);
      window.clearTimeout(deadline);

      cancelImagePreparation();
      cancelAnimationFrame(stagger.frameId);
    };
  }, [viewportRef, surfaceRef]);

  const loadMinimap = revealState === "staggering" || revealState === "shown";

  useEffect(() => {
    if (!loadMinimap) {
      return;
    }

    const content = minimapContentRef.current;

    if (!content) {
      return;
    }

    const images = Array.from(content.querySelectorAll("img"));
    const controller = new AbortController();

    // keep tracking late thumbnails so they can fade in after the map appears
    const timeout = Promise.withResolvers<void>();
    const deadline = window.setTimeout(timeout.resolve, MAX_THUMBNAIL_WAIT_MS);

    const thumbnails = images.map(async (image) => {
      await waitForImage(image, controller.signal);

      if (!controller.signal.aborted) {
        image.dataset.ready = "";
      }
    });

    void Promise.race([Promise.all(thumbnails), timeout.promise]).then(() => {
      if (controller.signal.aborted) {
        return;
      }

      window.clearTimeout(deadline);

      const cancelFade = afterNextPaint(() => setMinimapImagesReady(true));
      controller.signal.addEventListener("abort", cancelFade, { once: true });
    });

    return () => {
      controller.abort();
      window.clearTimeout(deadline);
    };
  }, [loadMinimap, minimapContentRef]);

  return {
    revealState,
    loadMinimap,
    minimapShown: revealState === "shown" && minimapImagesReady,
  };
}

function getVisibleItems(surface: HTMLElement, viewport: DOMRect) {
  return Array.from(surface.querySelectorAll<HTMLElement>("[data-board-item]")).filter((item) => {
    const bounds = item.getBoundingClientRect();

    // images at the edge of the screen count too
    return (
      bounds.right > viewport.left &&
      bounds.left < viewport.right &&
      bounds.bottom > viewport.top &&
      bounds.top < viewport.bottom
    );
  });
}

function waitForImage(image: HTMLImageElement, signal: AbortSignal) {
  if (signal.aborted) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    function finish() {
      image.removeEventListener("load", decode);

      image.removeEventListener("error", finish);
      signal.removeEventListener("abort", finish);

      resolve();
    }

    async function decode() {
      try {
        // downloading is not enough, the browser also needs to prepare the image for display
        await image.decode();
        finish();
      } catch {
        // a replacement source may still be loading
        if (image.complete) {
          finish();
        }
      }
    }

    image.addEventListener("load", decode);
    image.addEventListener("error", finish);
    // stop waiting while the browser continues loading the image
    signal.addEventListener("abort", finish, { once: true });

    // try now too, since a cached image may already be loaded
    void decode();
  });
}
