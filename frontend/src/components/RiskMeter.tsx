"use client";

import { useLanguage } from "@/lib/language-context";

interface RiskMeterProps {
  riskIndex: number;
  size?: "sm" | "md" | "lg";
}

export default function RiskMeter({ riskIndex, size = "md" }: RiskMeterProps) {
  const { t } = useLanguage();
  const percentage = Math.min(Math.max(riskIndex * 100, 0), 100);

  let level: string;
  let color: string;
  let glowColor: string;

  if (riskIndex < 0.2) {
    level = t.risk.veryLow;
    color = "#22c55e";
    glowColor = "rgba(34, 197, 94, 0.2)";
  } else if (riskIndex < 0.4) {
    level = t.risk.low;
    color = "#84cc16";
    glowColor = "rgba(132, 204, 22, 0.2)";
  } else if (riskIndex < 0.6) {
    level = t.risk.moderate;
    color = "#eab308";
    glowColor = "rgba(234, 179, 8, 0.2)";
  } else if (riskIndex < 0.8) {
    level = t.risk.high;
    color = "#f97316";
    glowColor = "rgba(249, 115, 22, 0.2)";
  } else {
    level = t.risk.veryHigh;
    color = "#ef4444";
    glowColor = "rgba(239, 68, 68, 0.2)";
  }

  const dimensions = {
    sm: { width: 110, height: 110, strokeWidth: 7, fontSize: "text-base", labelSize: "text-[10px]" },
    md: { width: 160, height: 160, strokeWidth: 9, fontSize: "text-2xl", labelSize: "text-xs" },
    lg: { width: 200, height: 200, strokeWidth: 11, fontSize: "text-3xl", labelSize: "text-xs" },
  };

  const dim = dimensions[size];
  const radius = (dim.width - dim.strokeWidth * 2) / 2;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const cy = dim.height - dim.strokeWidth;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: dim.width, height: dim.height / 2 + 24 }}>
        <svg
          width={dim.width}
          height={dim.height / 2 + 24}
          viewBox={`0 0 ${dim.width} ${dim.height / 2 + 24}`}
          style={{ filter: `drop-shadow(0 0 12px ${glowColor})` }}
        >
          <path
            d={`M ${dim.strokeWidth} ${cy} A ${radius} ${radius} 0 0 1 ${dim.width - dim.strokeWidth} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={dim.strokeWidth}
            strokeLinecap="round"
          />
          <path
            d={`M ${dim.strokeWidth} ${cy} A ${radius} ${radius} 0 0 1 ${dim.width - dim.strokeWidth} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth={dim.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span className={`${dim.fontSize} font-bold tracking-tight`} style={{ color }}>
            {percentage.toFixed(1)}%
          </span>
        </div>
      </div>
      <span
        className={`${dim.labelSize} font-semibold px-3 py-1 rounded-full tracking-wide uppercase`}
        style={{ color, background: glowColor }}
      >
        {level} {t.risk.riskLabel}
      </span>
    </div>
  );
}
