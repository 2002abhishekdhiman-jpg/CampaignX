"use client";

import { useRef } from "react";
import { gsap, useGsapContext } from "@/lib/gsap";

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}

/** Counts up to `value` with GSAP when the element mounts. */
export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = "",
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const format = (n: number) =>
    `${n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`;

  useGsapContext(() => {
    const el = ref.current;
    if (!el) return;
    const proxy = { current: 0 };
    gsap.to(proxy, {
      current: value,
      duration: 1.1,
      ease: "power2.out",
      delay: 0.15,
      onUpdate: () => {
        el.textContent = format(proxy.current);
      },
    });
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
