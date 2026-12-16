"use client";

import { use, useState } from "react";
import { browser } from "react-dom";

import { startSnow } from "./renderer";
import styles from "./Snow.module.css";

export default function Snow() {
  use(browser("december snow easter egg, shown by the visitor's date"));

  const [visible] = useState(() => new Date().getMonth() === 11);

  return visible ? <canvas aria-hidden ref={startSnow} className={styles.snow} /> : null;
}
