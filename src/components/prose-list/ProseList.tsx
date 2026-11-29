import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactNode } from "react";

// about one line of body text at the content width
const LOOSE_WORDS_PER_ITEM = 12;

const WORD = /\S*[\p{L}\p{N}]\S*/gu;

type ProseListProps =
  | ({ as?: "ul" } & ComponentPropsWithoutRef<"ul">)
  | ({ as: "ol" } & ComponentPropsWithoutRef<"ol">);

export default function ProseList({ as: List = "ul", ...props }: ProseListProps) {
  const itemCount = Children.toArray(props.children).filter(isValidElement).length;
  const wordsPerItem = countWords(props.children) / itemCount;
  const spacing = wordsPerItem >= LOOSE_WORDS_PER_ITEM ? "loose" : "tight";

  return <List data-spacing={spacing} {...props} />;
}

function countWords(node: ReactNode): number {
  return Children.toArray(node).reduce<number>((total, child) => {
    if (typeof child === "string" || typeof child === "number") {
      return total + (String(child).match(WORD)?.length ?? 0);
    }

    if (isValidElement<{ children?: ReactNode }>(child)) {
      return total + countWords(child.props.children);
    }

    return total;
  }, 0);
}
