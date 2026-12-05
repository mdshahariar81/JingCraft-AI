
"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

// Defines the content structure for each scroll card.
interface StickyScrollItem {
  title: string;
  description: string;
  content?: ReactNode;
}

interface StickyScrollProps {
  content: StickyScrollItem[];
  contentClassName?: string;
}

// Background colors used for active cards.
const backgroundColors = [
  "#0f172a",
  "#000000",
  "#171717",
];

// Gradient backgrounds used in the visual panel.
const linearGradients = [
  "linear-gradient(to bottom right, #06b6d4, #10b981)",
  "linear-gradient(to bottom right, #ec4899, #6366f1)",
  "linear-gradient(to bottom right, #f97316, #eab308)",
];

export const StickyScroll = ({
  content,
  contentClassName,
}: StickyScrollProps) => {
  const [activeCard, setActiveCard] = useState(0);

  // Provides a properly typed scroll container reference.
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    container: ref,
    offset: ["start start", "end start"],
  });

  const cardLength = content.length;

  // Updates the active card based on the scroll position.
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (cardLength === 0) return;

    const cardsBreakpoints = content.map(
      (_, index) => index / cardLength,
    );

    const closestBreakpointIndex = cardsBreakpoints.reduce(
      (acc, breakpoint, index) => {
        const distance = Math.abs(latest - breakpoint);

        if (
          distance <
          Math.abs(latest - cardsBreakpoints[acc])
        ) {
          return index;
        }

        return acc;
      },
      0,
    );

    setActiveCard(closestBreakpointIndex);
  });

  // Derives the visual styles directly from the active card.
  const backgroundColor =
    backgroundColors[activeCard % backgroundColors.length];

  const backgroundGradient =
    linearGradients[activeCard % linearGradients.length];

  // Prevents rendering errors when no content is provided.
  if (cardLength === 0) {
    return null;
  }

  return (
    <motion.div
      animate={{ backgroundColor }}
      className="relative flex h-[30rem] justify-center space-x-10 overflow-y-auto rounded-md p-10"
      ref={ref}
    >
      <div className="relative flex items-start px-4">
        <div className="max-w-2xl">
          {content.map((item, index) => (
            <div key={item.title + index} className="my-20">
              <motion.h2
                initial={{ opacity: 0 }}
                animate={{
                  opacity: activeCard === index ? 1 : 0.3,
                }}
                className="text-2xl font-bold text-slate-100"
              >
                {item.title}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{
                  opacity: activeCard === index ? 1 : 0.3,
                }}
                className="mt-10 max-w-sm text-kg text-slate-300"
              >
                {item.description}
              </motion.p>
            </div>
          ))}

          <div className="h-40" />
        </div>
      </div>

      <div
        style={{ background: backgroundGradient }}
        className={cn(
          "sticky top-10 hidden h-60 w-80 overflow-hidden rounded-md bg-white lg:block",
          contentClassName,
        )}
      >
        {content[activeCard]?.content ?? null}
      </div>
    </motion.div>
  );
};
