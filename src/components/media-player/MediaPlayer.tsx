"use client";

import clsx from "clsx";
import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type RefObject,
  type ReactNode,
} from "react";

import useShortcuts from "../../hooks/useShortcuts";
import { clamp } from "../../utils/math";

import styles from "./MediaPlayer.module.css";

interface MediaPlayerContextValue {
  videoRef: RefObject<HTMLVideoElement | null>;
  togglePlayback: () => Promise<void>;
  setIndicator: (indicator: IndicatorState) => void;
  indicator: IndicatorState;
}

interface MediaPlayerRootProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
  shortcutsEnabled?: boolean;
}

interface MediaPlayerIconProps {
  className?: string;
}

type ShortcutHandlers = Parameters<typeof useShortcuts>[0];
interface MediaPlayerVideoProps extends Omit<ComponentPropsWithoutRef<"video">, "ref"> {
  active?: boolean;
}
type Indicator = "play" | "pause";
type IndicatorState = Indicator | null;

const MediaPlayerContext = createContext<MediaPlayerContextValue | null>(null);

const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const FRAME_DURATION = 1 / 30;
const KEYBOARD_SEEK_SECONDS = 10;
const ARROW_KEY_SEEK_SECONDS = 5;
const PERCENT_SHORTCUT_COUNT = 10;

function useMediaPlayerContext(componentName: string) {
  const context = use(MediaPlayerContext);

  if (!context) {
    throw new Error(`${componentName} must be used inside MediaPlayer.Root`);
  }

  return context;
}

function toggleTextTrack(track: TextTrack) {
  track.mode = track.mode === "showing" || track.mode === "hidden" ? "disabled" : "showing";
}

async function playWithoutInterrupting(video: HTMLVideoElement) {
  try {
    await video.play();
    return true;
  } catch {
    return false;
  }
}

function Root({ children, className, shortcutsEnabled = false, ...props }: MediaPlayerRootProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [indicator, setIndicator] = useState<IndicatorState>(null);

  function showIndicator(nextIndicator: Indicator) {
    setIndicator(nextIndicator);
  }

  function withVideo(action: (video: HTMLVideoElement) => void) {
    const video = videoRef.current;

    if (video) {
      action(video);
    }
  }

  function withSeekableVideo(action: (video: HTMLVideoElement) => void) {
    withVideo((video) => {
      if (Number.isFinite(video.duration)) {
        action(video);
      }
    });
  }

  async function togglePlayback() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (video.paused || video.ended) {
      const didPlay = await playWithoutInterrupting(video);

      if (didPlay) {
        showIndicator("pause");
      }

      return;
    }

    video.pause();
    showIndicator("play");
  }

  async function toggleMute() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const shouldUnmute = video.muted || video.volume === 0;

    if (shouldUnmute) {
      video.muted = false;

      if (video.volume === 0) {
        video.volume = 1;
      }

      await playWithoutInterrupting(video);
      return;
    }

    video.muted = true;
  }

  function seekBy(seconds: number) {
    withSeekableVideo((video) => {
      video.currentTime = clamp(video.currentTime + seconds, 0, video.duration);
    });
  }

  function seekToPercentage(percentage: number) {
    withSeekableVideo((video) => {
      video.currentTime = video.duration * percentage;
    });
  }

  function adjustVolumeBy(delta: number) {
    withVideo((video) => {
      video.muted = false;
      video.volume = clamp(video.volume + delta, 0, 1);
    });
  }

  function cyclePlaybackRate(direction: 1 | -1) {
    withVideo((video) => {
      const currentIndex = PLAYBACK_RATES.indexOf(video.playbackRate);
      const safeIndex = currentIndex === -1 ? PLAYBACK_RATES.indexOf(1) : currentIndex;
      const nextIndex = clamp(safeIndex + direction, 0, PLAYBACK_RATES.length - 1);

      const nextRate = PLAYBACK_RATES[nextIndex];

      if (nextRate !== undefined) {
        video.playbackRate = nextRate;
      }
    });
  }

  async function toggleFullscreen() {
    const root = rootRef.current;

    if (!root) {
      return;
    }

    if (document.fullscreenElement === root) {
      await document.exitFullscreen();
      return;
    }

    await root.requestFullscreen();
  }

  function toggleCaptions() {
    withVideo((video) => {
      const track = video.textTracks?.[0];

      if (track) {
        toggleTextTrack(track);
      }
    });
  }

  function stepFrame(direction: 1 | -1) {
    withVideo((video) => {
      if (!video.paused) {
        return;
      }

      video.currentTime = clamp(
        video.currentTime + direction * FRAME_DURATION,
        0,
        video.duration || Number.MAX_SAFE_INTEGER,
      );
    });
  }

  const shortcutHandlers: ShortcutHandlers = {
    S: () => void toggleMute(),
    M: () => void toggleMute(),
    K: () => void togglePlayback(),
    " ": () => void togglePlayback(),
    J: () => seekBy(-KEYBOARD_SEEK_SECONDS),
    L: () => seekBy(KEYBOARD_SEEK_SECONDS),
    ArrowLeft: () => seekBy(-ARROW_KEY_SEEK_SECONDS),
    ArrowRight: () => seekBy(ARROW_KEY_SEEK_SECONDS),
    ArrowUp: () => adjustVolumeBy(0.05),
    ArrowDown: () => adjustVolumeBy(-0.05),
    F: () => void toggleFullscreen(),
    C: toggleCaptions,
    ".": () => stepFrame(1),
    ",": () => stepFrame(-1),
    ">": () => cyclePlaybackRate(1),
    "<": () => cyclePlaybackRate(-1),
    0: () => seekToPercentage(0 / PERCENT_SHORTCUT_COUNT),
    1: () => seekToPercentage(1 / PERCENT_SHORTCUT_COUNT),
    2: () => seekToPercentage(2 / PERCENT_SHORTCUT_COUNT),
    3: () => seekToPercentage(3 / PERCENT_SHORTCUT_COUNT),
    4: () => seekToPercentage(4 / PERCENT_SHORTCUT_COUNT),
    5: () => seekToPercentage(5 / PERCENT_SHORTCUT_COUNT),
    6: () => seekToPercentage(6 / PERCENT_SHORTCUT_COUNT),
    7: () => seekToPercentage(7 / PERCENT_SHORTCUT_COUNT),
    8: () => seekToPercentage(8 / PERCENT_SHORTCUT_COUNT),
    9: () => seekToPercentage(9 / PERCENT_SHORTCUT_COUNT),
  };

  useShortcuts(shortcutHandlers, {
    enabled: shortcutsEnabled,
    preventDefault: true,
  });

  return (
    <MediaPlayerContext.Provider
      value={{
        videoRef,
        togglePlayback,
        setIndicator,
        indicator,
      }}
    >
      <div ref={rootRef} className={clsx(styles.root, className)} {...props}>
        {children}
      </div>
    </MediaPlayerContext.Provider>
  );
}

function Video({
  active,
  autoPlay = true,
  className,
  controls = false,
  loop = true,
  muted = true,
  onClick,
  playsInline = true,
  preload = "metadata",
  ...props
}: MediaPlayerVideoProps) {
  const { videoRef, togglePlayback, setIndicator, indicator } =
    useMediaPlayerContext("MediaPlayer.Video");
  const playbackRef = useRef({ shouldResume: autoPlay, wasActive: false });

  useEffect(() => {
    const video = videoRef.current;

    if (!video || active === undefined) {
      return;
    }

    const playback = playbackRef.current;

    if (active) {
      playback.wasActive = true;

      if (playback.shouldResume) {
        // browsers block autoplay with sound until the reader clicks, taps or presses a key
        if (!muted) {
          video.muted = !navigator.userActivation.hasBeenActive;
        }

        void playWithoutInterrupting(video);
      }

      return;
    }

    if (playback.wasActive) {
      playback.shouldResume = video.ended || !video.paused;
    }

    playback.wasActive = false;
    video.pause();
    setIndicator(null);
  }, [active, muted, setIndicator, videoRef]);

  return (
    <div className={styles.stage}>
      <div className={styles.frame}>
        <video
          {...props}
          ref={videoRef}
          autoPlay={active === undefined ? autoPlay : false}
          controls={controls}
          loop={loop}
          muted={muted}
          playsInline={playsInline}
          preload={preload}
          onClick={(event) => {
            onClick?.(event);

            if (!event.defaultPrevented) {
              void togglePlayback();
            }
          }}
          className={clsx(styles.video, className)}
        />
        {indicator && active !== false && (
          <div
            aria-hidden
            className={styles.playbackIndicator}
            data-indicator={indicator}
            onAnimationEnd={() => {
              if (indicator === "pause") {
                setIndicator(null);
              }
            }}
          >
            {indicator === "play" ? (
              <PlayIcon className={styles.playbackIcon} />
            ) : (
              <PauseIcon className={styles.playbackIcon} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PlayIcon({ className }: MediaPlayerIconProps) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 18 18" fill="none">
      <path
        d="M5.5 3.8C5.5 3.25 6.08 2.9 6.55 3.18L14.8 8.08C15.28 8.36 15.28 9.08 14.8 9.36L6.55 14.26C6.08 14.54 5.5 14.19 5.5 13.64V3.8Z"
        fill="currentColor"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="0.5"
      />
    </svg>
  );
}

function PauseIcon({ className }: MediaPlayerIconProps) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 18 18" fill="none">
      <rect x="4.5" y="3.5" width="3.5" height="11" rx="1" fill="currentColor" />
      <rect x="10" y="3.5" width="3.5" height="11" rx="1" fill="currentColor" />
    </svg>
  );
}

export const MediaPlayer = Object.assign(Root, {
  Root,
  Video,
});
