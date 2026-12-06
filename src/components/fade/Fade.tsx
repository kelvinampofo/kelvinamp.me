import clsx from "clsx";
import type { CSSProperties, HTMLAttributes, Ref } from "react";

import styles from "./Fade.module.css";

type Side = "top" | "bottom" | "left" | "right";

interface FadeProps extends Omit<HTMLAttributes<HTMLDivElement>, "style"> {
  side?: Side;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export default function Fade({ side = "top", className, style, ref, ...props }: FadeProps) {
  return (
    <div
      {...props}
      ref={ref}
      aria-hidden
      data-side={side}
      className={clsx(styles.fade, className)}
      style={style}
    />
  );
}
