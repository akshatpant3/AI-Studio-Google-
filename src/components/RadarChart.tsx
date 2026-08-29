import React from "react";
import { StockMetrics } from "../types";

interface RadarChartProps {
  metrics: StockMetrics;
  size?: number;
}

export default function RadarChart({ metrics, size = 180 }: RadarChartProps) {
  const center = size / 2;
  const rMax = size * 0.4; // 40% of size is the max radius

  // Calculate scores for 5 axes (from 0 to 100)
  
  // 1. Technical Capitulation (Higher if oversold and heavily corrected)
  const rsiScore = Math.max(0, Math.min(100, (100 - metrics.rsi * 2))); // RSI < 25 is > 50 score
  const perfScore = Math.max(0, Math.min(100, -metrics.perf1Y * 1.5));  // Down 30% is 45 score
  const technicalScore = (rsiScore + perfScore) / 2;

  // 2. Valuation Margin (Higher if PE < 25 and PEG < 1)
  const peScore = metrics.peTTM > 0 ? Math.max(0, Math.min(100, (35 - metrics.peTTM) * 4)) : 0;
  const pegScore = metrics.pegTTM > 0 ? Math.max(0, Math.min(100, (2 - metrics.pegTTM) * 50)) : 0;
  const valuationScore = (peScore + pegScore) / 2;

  // 3. Liquidity & Solvency (Higher if Cash > 30% and Current/Quick > 1.5)
  const cashPct = (metrics.totalCash / metrics.marketCap) * 100;
  const cashScore = Math.max(0, Math.min(100, cashPct * 2.5));
  const ratioScore = Math.max(0, Math.min(100, (metrics.quickRatio + metrics.currentRatio) * 20));
  const liquidityScore = (cashScore + ratioScore) / 2;

  // 4. Growth Velocity (Higher if Net Income 3Y > 20% and Revenue 5Y > 20%)
  const incomeScore = Math.max(0, Math.min(100, metrics.netIncomeGrowth3Y * 2));
  const revScore = Math.max(0, Math.min(100, metrics.revenueGrowth5Y * 2.5));
  const growthScore = (incomeScore + revScore) / 2;

  // 5. Capital Structure (Higher if Shares < 60M and Float is 50-70%)
  const sharesScore = Math.max(0, Math.min(100, (100 - metrics.sharesOutstanding) * 1.2));
  const floatScore = metrics.floatPercent >= 50 && metrics.floatPercent <= 70 ? 100 : 40;
  const structureScore = (sharesScore + floatScore) / 2;

  const axes = [
    { name: "Technicals", score: technicalScore },
    { name: "Valuation", score: valuationScore },
    { name: "Liquidity", score: liquidityScore },
    { name: "Growth", score: growthScore },
    { name: "Structure", score: structureScore },
  ];

  // Calculate coordinates for the polygon points
  const points = axes.map((axis, i) => {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const r = (axis.score / 100) * rMax;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  });

  const pointsString = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  // Background grid circles/pentagons
  const levels = [0.25, 0.5, 0.75, 1.0];

  return (
    <div className="flex flex-col items-center justify-center p-2 bg-white rounded border border-slate-200 shadow-sm" id={`radar-${metrics.ticker}`}>
      <svg width={size} height={size} className="overflow-visible">
        {/* Background Grid Lines */}
        {levels.map((level, idx) => {
          const gridPoints = axes.map((_, i) => {
            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const r = level * rMax;
            const x = center + r * Math.cos(angle);
            const y = center + r * Math.sin(angle);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          }).join(" ");

          return (
            <polygon
              key={idx}
              points={gridPoints}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="0.75"
              strokeDasharray={idx === 3 ? "none" : "2,2"}
            />
          );
        })}

        {/* Axes Lines */}
        {axes.map((_, i) => {
          const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
          const x = center + rMax * Math.cos(angle);
          const y = center + rMax * Math.sin(angle);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="0.75"
            />
          );
        })}

        {/* Data Polygon */}
        <polygon
          points={pointsString}
          fill="rgba(59, 130, 246, 0.15)"
          stroke="#3b82f6"
          strokeWidth="1.75"
          className="transition-all duration-500 ease-in-out"
        />

        {/* Data Dots */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3.5"
            fill="#3b82f6"
            stroke="#ffffff"
            strokeWidth="1"
            className="transition-all duration-500 ease-in-out"
          />
        ))}

        {/* Labels */}
        {axes.map((axis, i) => {
          const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
          // Offset labels slightly outwards
          const offsetFactor = 1.22;
          const x = center + rMax * offsetFactor * Math.cos(angle);
          const y = center + rMax * offsetFactor * Math.sin(angle);

          // Adjust alignment
          let textAnchor = "middle";
          if (Math.cos(angle) > 0.1) textAnchor = "start";
          if (Math.cos(angle) < -0.1) textAnchor = "end";

          return (
            <text
              key={i}
              x={x}
              y={y + 4}
              fontSize="9"
              fontWeight="600"
              fill="#64748b"
              textAnchor={textAnchor}
              className="font-sans font-medium tracking-tight"
            >
              {axis.name}
            </text>
          );
        })}
      </svg>
      <div className="mt-2 text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">
        Index: {Math.round(axes.reduce((acc, curr) => acc + curr.score, 0) / 5)}/100
      </div>
    </div>
  );
}
