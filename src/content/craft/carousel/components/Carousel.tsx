"use client";

import clsx from "clsx";
import { Children, type ReactNode, useLayoutEffect, useRef, useState } from "react";

import styles from "./Carousel.module.css";

type Direction = "previous" | "next";

function snapPositions(list: HTMLUListElement) {
  const { left, width } = list.getBoundingClientRect();
  const end = list.scrollWidth - list.clientWidth;

  return Array.from(list.children, (slide) => {
    const rect = slide.getBoundingClientRect();
    const centre = list.scrollLeft + rect.left - left + (rect.width - width) / 2;

    return Math.max(0, Math.min(centre, end));
  });
}

function nearestIndex(positions: number[], scrollLeft: number) {
  const distances = positions.map((position) => Math.abs(scrollLeft - position));

  // before the first measurement there are no positions, so fall back to the first slide
  return Math.max(0, distances.indexOf(Math.min(...distances)));
}

function pointerDirection(event: React.MouseEvent<HTMLUListElement>) {
  const { left, width } = event.currentTarget.getBoundingClientRect();

  return event.clientX < left + width / 2 ? "previous" : "next";
}

export default function Carousel({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLUListElement>(null);
  const positions = useRef<number[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<Direction | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const article = list?.closest("article");
    const rail = article?.closest(".layout-grid")?.querySelector(".layout-rail");

    if (!list || !article || !rail) {
      return;
    }

    const alignSlides = () => {
      // read the slide in view before the margins move it
      const index = nearestIndex(positions.current, list.scrollLeft);
      const { left, right } = article.getBoundingClientRect();
      const bleed = left - rail.getBoundingClientRect().left;
      const available = document.documentElement.clientWidth - right;

      list.style.marginInlineStart = `${-bleed}px`;
      list.style.marginInlineEnd = `${-Math.min(bleed, available)}px`;

      positions.current = snapPositions(list);
      list.scrollTo({ left: positions.current[index], behavior: "instant" });
    };

    const syncActiveSlide = () => {
      setActiveIndex(nearestIndex(positions.current, list.scrollLeft));
    };

    alignSlides();

    window.addEventListener("resize", alignSlides);
    list.addEventListener("scroll", syncActiveSlide);

    return () => {
      window.removeEventListener("resize", alignSlides);
      list.removeEventListener("scroll", syncActiveSlide);
    };
  }, []);

  function move(list: HTMLUListElement, direction: Direction) {
    const left = positions.current[activeIndex + (direction === "next" ? 1 : -1)];

    if (left !== undefined) {
      list.scrollTo({ left });
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.currentTarget, event.key === "ArrowLeft" ? "previous" : "next");
    }
  }

  const className = clsx(
    styles.carousel,
    direction === "previous" && activeIndex > 0 && styles.previousCursor,
    direction === "next" && activeIndex < Children.count(children) - 1 && styles.nextCursor,
  );

  return (
    <ul
      ref={listRef}
      className={className}
      data-list="unstyled"
      tabIndex={0}
      aria-label="Architecture photographs"
      aria-keyshortcuts="ArrowLeft ArrowRight"
      onKeyDown={handleKeyDown}
      onClick={(event) => move(event.currentTarget, pointerDirection(event))}
      onMouseMove={(event) => setDirection(pointerDirection(event))}
      onMouseLeave={() => setDirection(null)}
    >
      {Children.map(children, (child, index) => (
        <li className={styles.slide} aria-current={index === activeIndex || undefined}>
          {child}
        </li>
      ))}
    </ul>
  );
}
