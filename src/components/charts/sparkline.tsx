"use client";

import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";

const TONE_COLORS = {
  primary: "#2563eb",
  info: "#0ea5e9",
  success: "#16a34a",
  warning: "#f59e0b",
} as const;

interface SparklineProps {
  data: number[];
  tone: keyof typeof TONE_COLORS;
}

/** Tiny trend line for statistic cards. */
export function Sparkline({ data, tone }: SparklineProps) {
  const color = TONE_COLORS[tone];
  const points = data.map((value) => ({ value }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={points} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <YAxis type="number" domain={["dataMin", "dataMax"]} hide />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.8}
          fillOpacity={0.12}
          fill={color}
          isAnimationActive
          animationDuration={900}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
