import React from "react";
import { StockMatchResult } from "../types";
import RadarChart from "./RadarChart";
import { 
  Check, X, TrendingDown, HelpCircle, Sparkles, 
  DollarSign, Percent, Award, AlertCircle 
} from "lucide-react";

interface StockCardProps {
  matchResult: StockMatchResult;
  rank: number;
  onAudit: (ticker: string, result: StockMatchResult) => void | Promise<void>;
  isAuditing: boolean;
}

const StockCard: React.FC<StockCardProps> = ({ matchResult, rank, onAudit, isAuditing }) => {
  const { stock, score, matchDetails } = matchResult;

  const getGroupColor = (satisfied: boolean) => {
    return satisfied 
      ? "bg-emerald-50/70 text-emerald-700 border-emerald-200" 
      : "bg-slate-50 text-slate-500 border-slate-200";
  };

  const formatLargeNum = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(1)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
    return `$${num.toLocaleString()}`;
  };

  // Helper to determine style ranking classes dynamically
  const getStyleClasses = (styleRanking: string) => {
    const s = styleRanking || "";
    const normalized = s.toLowerCase();
    
    // 1. Buffett + Lynch Style / Buffett + Lynch
    if (normalized.includes("buffett + lynch") || normalized.includes("buffet + lynch") || normalized.includes("buffett+lynch")) {
      return {
        box: "bg-emerald-100 border-emerald-300 text-emerald-800",
        label: "text-emerald-600"
      };
    }
    // 2. Peter Lynch Style / Lynch Style
    if (normalized.includes("peter lynch") || normalized.includes("lynch")) {
      return {
        box: "bg-sky-100 border-sky-300 text-sky-800",
        label: "text-sky-600"
      };
    }
    // 3. Buffet Style / Buffett Style
    if (normalized.includes("buffett") || normalized.includes("buffet")) {
      return {
        box: "bg-blue-100 border-blue-300 text-blue-900",
        label: "text-blue-700"
      };
    }
    // Default fallback
    return {
      box: "bg-slate-100 border-slate-300 text-slate-800",
      label: "text-slate-500"
    };
  };

  // Group metrics for beautiful display
  const group1ValuationAndTechnicals = [
    { label: "1Y Performance", key: "perf1Y", val: `${stock.perf1Y}%` },
    { label: "Daily Change", key: "changePercent", val: `${stock.changePercent}%` },
    { label: "RSI (14-Day)", key: "rsi", val: stock.rsi },
    { label: "52W Range Position", key: "price52WRange", val: matchDetails["price52WRange"]?.value },
    { label: "P/E Ratio (TTM)", key: "peTTM", val: stock.peTTM },
    { label: "PEG Ratio (TTM)", key: "pegTTM", val: stock.pegTTM },
    { label: "PEG Ratio (Forward)", key: "pegFWD", val: stock.pegFWD },
    { label: "Price / Cash Flow", key: "priceToCashFlow", val: stock.priceToCashFlow },
  ];

  const group2BalanceSheet = [
    { label: "Market Cap", key: "marketCap", val: formatLargeNum(stock.marketCap) },
    { label: "Total Cash % Cap", key: "totalCash", val: matchDetails["totalCash"]?.value },
    { label: "Debt to Equity", key: "debtToEquity", val: `${stock.debtToEquity}%` },
    { label: "Shares Outstanding", key: "sharesOutstanding", val: `${stock.sharesOutstanding}M` },
    { label: "Float Percentage", key: "floatPercent", val: `${stock.floatPercent.toFixed(1)}%` },
    { label: "Quick Ratio", key: "quickRatio", val: stock.quickRatio },
    { label: "Current Ratio", key: "currentRatio", val: stock.currentRatio },
  ];

  const group3GrowthAndProjections = [
    { label: "Net Income Margin", key: "netIncomeMargin", val: `${stock.netIncomeMargin}%` },
    { label: "Net Income 3Y Growth", key: "netIncomeGrowth3Y", val: `${stock.netIncomeGrowth3Y}%` },
    { label: "Revenue 5Y Growth", key: "revenueGrowth5Y", val: `${stock.revenueGrowth5Y}%` },
    { label: "FCF 3Y Growth", key: "fcfGrowth3Y", val: `${stock.fcfGrowth3Y}%` },
    { label: "Expected 3-5Y CAGR", key: "cagr3_5Y", val: `${stock.cagr3_5Y}%` },
  ];

  const capitalAndEarnings = [
    { label: "EPS Actual", key: "epsActual", val: `$${stock.epsActual}` },
    { label: "EPS Surprise", key: "epsSurprise", val: `${stock.epsSurprise}%` },
    { label: "EPS Estimate", key: "epsEstimate", val: `$${stock.epsEstimate}` },
    { label: "Upcoming Earnings", key: "upcomingEarnings", val: stock.upcomingEarnings || "Jul 28, 2026, 4:05 PM" }
  ];

  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 p-6 md:p-8 flex flex-col justify-between relative overflow-hidden" id={`card-${stock.ticker}`}>
      {/* Background radial accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full blur-3xl opacity-20 pointer-events-none" />

      {/* Header section */}
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-[#0F172A] text-blue-400 border border-slate-700 font-mono font-bold flex items-center justify-center text-lg shadow-sm shrink-0">
              {stock.ticker}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-sans font-bold text-lg md:text-xl text-slate-800 tracking-tight" title={stock.name}>
                  {stock.name.length > 25 ? stock.name.substring(0, 25) + "..." : stock.name}
                </h3>
                <span className="bg-slate-100 text-slate-600 text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border border-slate-200 font-sans">
                  {stock.sector}
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5 font-mono">Rank #{rank} in Active Radar Selection</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="font-mono text-2xl font-black text-slate-900">${stock.price.toFixed(2)}</div>
                <div className={`flex items-center justify-end text-xs font-bold gap-1 ${stock.changePercent < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {stock.changePercent < 0 ? <TrendingDown size={13} /> : null}
                  <span>{stock.changePercent}% today</span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5 items-stretch min-w-[100px]">
                <div className="bg-blue-50 border border-blue-200 rounded px-4 py-2 text-center shadow-sm">
                  <div className="font-sans font-black text-2xl text-blue-700 tracking-tight">{score}<span className="text-xs text-blue-400 font-normal">/22</span></div>
                  <div className="text-[9px] uppercase tracking-wider text-blue-500 font-bold font-mono">Rules Met</div>
                </div>
                
                {/* Buffett+Lynch+Wood Style box just underneath Rules Met */}
                <div className={`border rounded px-2.5 py-1 text-center shadow-sm transition-colors duration-150 ${getStyleClasses(stock.styleRanking).box}`}>
                  <div className="font-sans font-extrabold text-[10px] leading-tight">
                    {stock.styleRanking}
                  </div>
                  <div className={`text-[8px] uppercase tracking-wider font-bold font-mono mt-0.5 ${getStyleClasses(stock.styleRanking).label}`}>Style Match</div>
                </div>
              </div>
            </div>

            {/* RSI/Support Entry Zone & 10x/100x Probability right below price */}
            <div className="flex flex-wrap items-center gap-2 justify-end text-xs">
              <span className="text-slate-500 font-sans">
                RSI/Support Entry Zone: <strong className="text-emerald-600 font-bold font-sans">{stock.entryZone}</strong>
              </span>
              <span className="text-slate-300 font-mono">|</span>
              <span className="text-slate-500 font-sans">
                10x/100x Probability: <strong className="text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded font-black text-[11px] font-sans">{stock.probabilityScore}/100</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Content Section: Left: Checklist bento grid, Right: Spider Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Checklist Bento Grid */}
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Technicals & Valuation Group */}
            <div className="bg-slate-50/50 rounded border border-slate-200 p-4">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Valuation & Technicals
              </h4>
              <div className="space-y-2">
                {group1ValuationAndTechnicals.map((m) => {
                  const detail = matchDetails[m.key];
                  const satisfied = detail?.satisfied ?? false;
                  return (
                    <div key={m.key} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                      <span className="text-slate-500 font-sans">{m.label}</span>
                      <div className="flex items-center gap-2 font-mono font-bold">
                        <span className={satisfied ? "text-emerald-600" : "text-slate-400"}>{m.val}</span>
                        <div className={`w-4 h-4 rounded flex items-center justify-center border ${satisfied ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-100 border-slate-200 text-slate-300'}`}>
                          {satisfied ? <Check size={10} strokeWidth={3} /> : <X size={10} strokeWidth={3} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Solvency & Balance Sheet Group */}
            <div className="bg-slate-50/50 rounded border border-slate-200 p-4 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Solvency & Balance Sheet
                </h4>
                <div className="space-y-2">
                  {group2BalanceSheet.map((m) => {
                    const detail = matchDetails[m.key];
                    const satisfied = detail?.satisfied ?? false;
                    return (
                      <div key={m.key} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                        <span className="text-slate-500 font-sans">{m.label}</span>
                        <div className="flex items-center gap-2 font-mono font-bold">
                          <span className={satisfied ? "text-emerald-600" : "text-slate-400"}>{m.val}</span>
                          <div className={`w-4 h-4 rounded flex items-center justify-center border ${satisfied ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-100 border-slate-200 text-slate-300'}`}>
                            {satisfied ? <Check size={10} strokeWidth={3} /> : <X size={10} strokeWidth={3} />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="text-[10px] text-slate-400 font-mono italic mt-2 text-right">
                Pristine liquid reserves, high cash coverage.
              </div>
            </div>

            {/* Growth & Projections Group */}
            <div className="bg-slate-50/50 rounded border border-slate-200 p-4 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Growth & Projections
                </h4>
                <div className="space-y-2">
                  {group3GrowthAndProjections.map((m) => {
                    const detail = matchDetails[m.key];
                    const satisfied = detail?.satisfied ?? false;
                    return (
                      <div key={m.key} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                        <span className="text-slate-500 font-sans">{m.label}</span>
                        <div className="flex items-center gap-2 font-mono font-bold">
                          <span className={satisfied ? "text-emerald-600" : "text-slate-400"}>{m.val}</span>
                          <div className={`w-4 h-4 rounded flex items-center justify-center border ${satisfied ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-100 border-slate-200 text-slate-300'}`}>
                            {satisfied ? <Check size={10} strokeWidth={3} /> : <X size={10} strokeWidth={3} />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="text-[10px] text-slate-400 font-mono italic mt-2 text-right">
                Forward compounding catalysts.
              </div>
            </div>

          </div>

          {/* Spider/Radar Chart Widget */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center">
            <div className="w-full text-center mb-1 text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">
              Health Signature
            </div>
            <RadarChart metrics={stock} />
          </div>
        </div>

         {/* Capital Structure & Earnings Row */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-3">
          {capitalAndEarnings.map((m) => {
            if (m.key === "upcomingEarnings") {
              return (
                <div key={m.key} className="rounded border p-2 text-center bg-blue-50/60 text-blue-800 border-blue-200 flex flex-col justify-between">
                  <div className="text-[9px] font-mono font-bold uppercase tracking-wider opacity-70 line-clamp-1">{m.label}</div>
                  <div className="font-mono text-[10px] font-extrabold mt-1 text-blue-900 leading-tight">
                    {m.val}
                  </div>
                </div>
              );
            }
            const detail = matchDetails[m.key];
            const satisfied = detail?.satisfied ?? false;
            return (
              <div key={m.key} className={`rounded border p-2 text-center ${getGroupColor(satisfied)}`}>
                <div className="text-[9px] font-mono font-bold uppercase tracking-wider opacity-60 line-clamp-1">{m.label}</div>
                <div className="font-mono text-xs font-black mt-1 flex items-center justify-center gap-1">
                  <span>{m.val}</span>
                  {satisfied ? <Check size={10} className="stroke-[3]" /> : <X size={10} className="stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Audit CTA */}
      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-blue-500" />
          <p className="text-xs text-slate-500 font-sans font-medium">
            {score >= 18 
              ? "Exemplary match candidate. Institutional accumulation likely." 
              : "Strong compounder candidate. Favorable valuation risk/reward."}
          </p>
        </div>
        <button
          onClick={() => onAudit(stock.ticker, matchResult)}
          disabled={isAuditing}
          className="bg-[#0F172A] hover:bg-slate-800 text-white font-sans font-bold text-xs px-5 py-2.5 rounded shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 group cursor-pointer border border-slate-800"
        >
          <Sparkles size={14} className="text-blue-400 group-hover:animate-pulse" />
          {isAuditing ? "Auditing Portfolio..." : "Run Deep AI Audit"}
        </button>
      </div>
    </div>
  );
};

export default StockCard;
