import clsx from "clsx";

import styles from "./Separator.module.css";

export default function Separator({ className, ...props }: React.ComponentProps<"hr">) {
  return <hr className={clsx(styles.separator, className)} {...props} />;
}
