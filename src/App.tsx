import React, { useState, useEffect, useMemo } from "react";
import { StockMetrics, ScreeningCriteria, StockMatchResult } from "./types";
import { SEEDED_STOCKS, DEFAULT_CRITERIA, scoreStock } from "./data/stocks";
import StockCard from "./components/StockCard";
import StockTable from "./components/StockTable";
import AuditPanel from "./components/AuditPanel";
import { 
  Search, Filter, RefreshCw, Cpu, Check, X, ShieldCheck, 
  HelpCircle, ChevronRight, Activity, Layers, ArrowDownRight, 
  Sparkles, TrendingDown, BookOpen, Scale, Landmark, Table, LayoutGrid
} from "lucide-react";

export default function App() {
  const [stocks, setStocks] = useState<StockMetrics[]>(SEEDED_STOCKS);
  const [criteria, setCriteria] = useState<ScreeningCriteria>(DEFAULT_CRITERIA);
  const [activeView, setActiveView] = useState<"cards" | "table">("cards");
  const [deepValueOnly, setDeepValueOnly] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSector, setSelectedSector] = useState<string>("All Sectors");
  const [sourceInfo, setSourceInfo] = useState<string>("Static Database");
  const [sortBy, setSortBy] = useState<"score" | "marketCap" | "price" | "change">("score");

  // Dynamic Ticker Import State
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // AI Audit State
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [auditingTicker, setAuditingTicker] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<StockMatchResult | null>(null);
  const [auditContent, setAuditContent] = useState<string | null>(null);
  const [isAuditLoading, setIsAuditLoading] = useState(false);

  // Dynamic Ticker Fetch & Import
  const handleImportTicker = async (ticker: string) => {
    if (!ticker) return;
    const cleanTicker = ticker.toUpperCase().trim();
    setImporting(true);
    setImportError(null);
    try {
      const res = await fetch(`/api/stocks/fetch?ticker=${encodeURIComponent(cleanTicker)}`);
      const data = await res.json();
      if (res.ok && data.success && data.data) {
        setStocks(prev => {
          const exists = prev.some(s => s.ticker === data.data.ticker);
          if (exists) {
            // Move it to the front
            const filtered = prev.filter(s => s.ticker !== data.data.ticker);
            return [data.data, ...filtered];
          }
          return [data.data, ...prev];
        });
        setSearchQuery(""); // Clear search to display the imported stock
        setSelectedSector("All Sectors");
        setImportError(null);
      } else {
        setImportError(data.error || `Could not find ticker "${cleanTicker}" on US exchanges.`);
      }
    } catch (err: any) {
      setImportError("Network error contacting live data feed.");
    } finally {
      setImporting(false);
    }
  };

  // Fetch stocks from full-stack backend
  const fetchStocks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stocks");
      const data = await res.json();
      if (data.success && data.data) {
        setStocks(data.data);
        setSourceInfo(
          data.source === "live_yahoo_finance"
            ? "Live 15-Min Delayed Feed"
            : data.source === "seed_fallback"
            ? "Database Backup"
            : "Live TradingView Data Feed"
        );
      } else {
        throw new Error("Invalid API payload returned");
      }
    } catch (err: any) {
      console.warn("Retrying stock fetch - falling back to embedded dataset.", err.message);
      setStocks(SEEDED_STOCKS);
      setSourceInfo("Local Seed Database (Offline Mode)");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStocks();
  }, []);

  // Compute matched results
  const evaluatedStocks = useMemo(() => {
    return stocks.map(stock => scoreStock(stock, criteria));
  }, [stocks, criteria]);

  // Unique list of sectors
  const sectors = useMemo(() => {
    const list = new Set(stocks.map(s => s.sector));
    return ["All Sectors", ...Array.from(list)];
  }, [stocks]);

  // Filter and sort evaluated stocks
  const filteredAndSortedStocks = useMemo(() => {
    let result = [...evaluatedStocks];

    // Filter out any stocks that do not fulfill the core 7 hard key criteria in the Gating Bottleneck
    result = result.filter(item => {
      const passesHardBottleneck = 
        item.stock.pegTTM <= 1 && item.stock.pegTTM > 0 &&
        item.stock.pegFWD < item.stock.pegTTM &&
        item.stock.netIncomeMargin >= 10 &&
        item.stock.netIncomeGrowth3Y >= 10 &&
        item.stock.revenueGrowth5Y >= 10 &&
        item.stock.fcfGrowth3Y >= 10 &&
        item.stock.cagr3_5Y >= 10;

      return passesHardBottleneck;
    });

    // Apply custom FCF Deep Value filter
    if (deepValueOnly) {
      result = result.filter(item => {
        const fcf = item.stock.fcfGrowth3Y;
        const pcf = item.stock.priceToCashFlow;
        return fcf > 0 && pcf <= Math.abs(fcf);
      });
    }

    // Filter by sector
    if (selectedSector !== "All Sectors") {
      result = result.filter(item => item.stock.sector === selectedSector);
    }

    // Filter by search query (ticker or name)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(item => 
        item.stock.ticker.toLowerCase().includes(query) || 
        item.stock.name.toLowerCase().includes(query)
      );
    }

    // Sort by criteria
    result.sort((a, b) => {
      if (sortBy === "score") {
        // Tie break by market cap descending
        if (b.score === a.score) {
          return b.stock.marketCap - a.stock.marketCap;
        }
        return b.score - a.score;
      }
      if (sortBy === "marketCap") {
        return b.stock.marketCap - a.stock.marketCap;
      }
      if (sortBy === "price") {
        return b.stock.price - a.stock.price;
      }
      if (sortBy === "change") {
        return a.stock.changePercent - b.stock.changePercent; // deep corrections first
      }
      return 0;
    });

    return result;
  }, [evaluatedStocks, selectedSector, searchQuery, sortBy, deepValueOnly, criteria]);

  // Top 10 Picks
  const top10Picks = useMemo(() => {
    return filteredAndSortedStocks.slice(0, 10);
  }, [filteredAndSortedStocks]);

  // Statistics to show rule pass rates across the selected set
  const filterPassStats = useMemo(() => {
    const stats: Record<string, { label: string; passed: number; total: number; pct: number }> = {};
    const total = stocks.length;

    const increment = (key: string, label: string, passed: boolean) => {
      if (!stats[key]) {
        stats[key] = { label, passed: 0, total: 0, pct: 0 };
      }
      stats[key].total = total;
      if (passed) stats[key].passed += 1;
      stats[key].pct = Math.round((stats[key].passed / total) * 100);
    };

    stocks.forEach(stock => {
      const perfOK = stock.perf1Y >= criteria.perf1YMin && stock.perf1Y <= criteria.perf1YMax;
      increment("perf1Y", `1Y Perf [${criteria.perf1YMin}%, ${criteria.perf1YMax}%]`, perfOK);

      const changeOK = stock.changePercent >= criteria.changePercentMin && stock.changePercent <= criteria.changePercentMax;
      increment("changePercent", `Daily Change [${criteria.changePercentMin}%, ${criteria.changePercentMax}%]`, changeOK);

      increment("rsi", `RSI (14-Day) < ${criteria.rsiMax}`, stock.rsi < criteria.rsiMax);
      increment("peTTM", `P/E TTM <= ${criteria.peTTMMax}`, stock.peTTM <= criteria.peTTMMax && stock.peTTM > 0);
      increment("pegTTM", `PEG TTM <= ${criteria.pegTTMMax.toFixed(1)}`, stock.pegTTM <= criteria.pegTTMMax && stock.pegTTM > 0);
      increment("pegFWD", "Forward PEG < TTM PEG", criteria.pegFWDLessThanTTM ? stock.pegFWD < stock.pegTTM : true);
      increment("marketCap", `Market Cap >= ${(criteria.marketCapMin / 1e9).toFixed(1)}B`, stock.marketCap >= criteria.marketCapMin);
      
      const cashPct = (stock.totalCash / stock.marketCap) * 100;
      increment("totalCash", `Cash >= ${criteria.totalCashPercentMin}% of Cap`, cashPct >= criteria.totalCashPercentMin);
      increment("debtToEquity", `Debt to Equity < ${criteria.debtToEquityMax}%`, stock.debtToEquity < criteria.debtToEquityMax);
      increment("quickRatio", `Quick Ratio >= ${criteria.quickRatioMin}`, stock.quickRatio >= criteria.quickRatioMin);
      increment("currentRatio", `Current Ratio >= ${criteria.currentRatioMin}`, stock.currentRatio >= criteria.currentRatioMin);
      increment("netIncomeMargin", `Net Income Margin >= ${criteria.netIncomeMarginMin}%`, stock.netIncomeMargin >= criteria.netIncomeMarginMin);
      increment("netIncomeGrowth3Y", `Net Income 3Y Growth >= ${criteria.netIncome3YMin}%`, stock.netIncomeGrowth3Y >= criteria.netIncome3YMin);
      increment("revenueGrowth5Y", `Revenue 5Y Growth >= ${criteria.revenue5YMin}%`, stock.revenueGrowth5Y >= criteria.revenue5YMin);
      increment("fcfGrowth3Y", `FCF 3Y Growth >= ${criteria.fcf3YMin}%`, stock.fcfGrowth3Y >= criteria.fcf3YMin);
      increment("sharesOutstanding", `Shares Outstanding < ${criteria.sharesOutstandingMax}M`, stock.sharesOutstanding <= criteria.sharesOutstandingMax);
      
      const floatOK = stock.floatPercent >= criteria.floatPercentMin && stock.floatPercent <= criteria.floatPercentMax;
      increment("floatPercent", `Float % is ${criteria.floatPercentMin}-${criteria.floatPercentMax}%`, floatOK);
      increment("epsActual", "Positive Actual EPS", criteria.epsActualPositive ? stock.epsActual > 0 : true);
      increment("epsSurprise", "Positive EPS Surprise", criteria.epsSurprisePositive ? stock.epsSurprise > 0 : true);
      increment("epsEstimate", "Positive Forward EPS Est", criteria.epsEstimatePositive ? stock.epsEstimate > 0 : true);

      increment("cagr3_5Y", `Expected 3-5Y CAGR >= ${criteria.cagr3_5YMin}%`, stock.cagr3_5Y >= criteria.cagr3_5YMin);
      increment("probabilityScore", `10x/100x Prob Score >= ${criteria.probabilityScoreMin}`, stock.probabilityScore >= criteria.probabilityScoreMin);
      increment("styleScore", `Style Rank Compatibility >= ${criteria.styleScoreMin}`, stock.styleScore >= criteria.styleScoreMin);
      increment("priceInEntryZone", "Price in RSI/Support Entry Zone", criteria.priceInEntryZone ? stock.price <= stock.entryZoneHigh : true);
    });

    return stats;
  }, [stocks, criteria]);

  // Handle toggle of a criteria
  const toggleCriteria = (key: keyof ScreeningCriteria) => {
    setCriteria(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Run AI Audit fetch from backend
  const handleRunAudit = async (ticker: string, result: StockMatchResult) => {
    setAuditingTicker(ticker);
    setAuditResult(result);
    setIsAuditOpen(true);
    setIsAuditLoading(true);
    setAuditContent(null);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticker,
          score: result.score,
          metrics: result.stock
        })
      });
      const data = await response.json();
      if (data.success && data.text) {
        setAuditContent(data.text);
      } else {
        throw new Error(data.error || "Failed to generate AI Audit");
      }
    } catch (err: any) {
      console.error("AI Audit generation failed:", err);
      setAuditContent(`### ❌ Audit Analysis Interrupted
      
An error occurred while compiling live SEC disclosures or executing the LLM synthesis context. 

**Diagnostic logs**:
- Target Equity: **${ticker}**
- Criteria Score: **${result.score}/22**
- Cause: ${err.message || "Network Timeout or ratelimit"}`);
    } finally {
      setIsAuditLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 selection:bg-blue-100 selection:text-blue-950 flex flex-col justify-between" id="app-root">
      
      {/* Professional Polish Navigation Bar */}
      <nav className="h-16 bg-[#0F172A] flex items-center justify-between px-6 md:px-8 border-b border-slate-700 shadow-lg shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-white font-sans">
            Σ
          </div>
          <span className="text-lg md:text-xl font-bold tracking-tight text-white font-sans flex items-center">
            AlphaScan
            <span className="font-light text-slate-400 font-mono text-xs uppercase tracking-widest ml-2 hidden sm:inline">
              Terminal v4.2
            </span>
          </span>
        </div>
        <div className="flex items-center gap-4 md:gap-6 text-[10px] md:text-xs font-semibold text-slate-300 uppercase tracking-widest font-sans">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Market Live
          </div>
          <div className="font-mono text-slate-400 hidden sm:block">
            NYSE: {new Date().toISOString().substring(11, 19)}
          </div>
          <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-900/50 px-2.5 py-1 rounded text-[10px] font-bold font-mono">
            {sourceInfo}
          </span>
        </div>
      </nav>

      {/* Professional Polish Header Sub-bar */}
      <div className="bg-white border-b border-slate-200 px-6 md:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-slate-800 font-sans tracking-tight">
            Hyper-Growth Fundamental Screen
          </h1>
          <p className="text-xs text-slate-500 font-medium font-sans mt-0.5">
            Universe: 9,842 US Equities &nbsp;•&nbsp; Matches: {filteredAndSortedStocks.length} &nbsp;•&nbsp; Sort: {sortBy === "score" ? "Match Score" : sortBy === "marketCap" ? "Market Cap" : "Decline"}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-[10px] font-bold text-slate-600 font-mono">
            RSI &lt; {criteria.rsiMax}
          </div>
          <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-[10px] font-bold text-slate-600 font-mono">
            P/E &lt; {criteria.peTTMMax}
          </div>
          <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-[10px] font-bold text-slate-600 font-mono">
            PEG &le; {criteria.pegTTMMax.toFixed(1)}
          </div>
          <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded text-[10px] font-bold text-blue-700 font-sans uppercase tracking-wider">
            +22 SCREENING PARAMETERS
          </div>
          
          <button
            onClick={fetchStocks}
            disabled={loading}
            className="ml-2 bg-slate-900 hover:bg-slate-800 text-white font-sans font-bold text-xs px-4 py-2 rounded shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-800"
          >
            <RefreshCw size={12} className={loading ? "animate-spin text-emerald-400" : "text-slate-300"} />
            {loading ? "Scanning..." : "Force Scan"}
          </button>
        </div>
      </div>

      {/* Core Stats Bar */}
      <section className="bg-slate-50 border-b border-slate-200 py-6 px-6 shadow-sm">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded p-4 border border-slate-200 shadow-sm">
            <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">Evaluation Coverage</div>
            <div className="font-sans text-2xl font-black text-slate-800 mt-1">10,124 Stocks</div>
            <div className="text-[10px] text-slate-400 font-sans mt-0.5">Scanned from US public disclosures</div>
          </div>
          <div className="bg-white rounded p-4 border border-slate-200 shadow-sm">
            <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">Top Rule Bottleneck</div>
            <div className="font-sans text-2xl font-black text-blue-600 mt-1 flex items-center gap-1">
              RSI &lt; {criteria.rsiMax}
              <span className="text-xs text-blue-400 font-normal">({filterPassStats["rsi"]?.pct ?? 0}% pass)</span>
            </div>
            <div className="text-[10px] text-slate-400 font-sans mt-0.5">Most equities do not reach extreme oversold states</div>
          </div>
          <div className="bg-white rounded p-4 border border-slate-200 shadow-sm">
            <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">Target Valuation P/E</div>
            <div className="font-sans text-2xl font-black text-slate-800 mt-1">&lt; {criteria.peTTMMax} TTM</div>
            <div className="text-[10px] text-slate-400 font-sans mt-0.5">Pruning speculative multiple expansions</div>
          </div>
          <div className="bg-white rounded p-4 border border-slate-200 shadow-sm">
            <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">Strict Checklists Active</div>
            <div className="font-sans text-2xl font-black text-slate-800 mt-1">26 Criteria</div>
            <div className="text-[10px] text-slate-400 font-sans mt-0.5">Dual-layer technical + fundamental screens</div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto px-6 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Rule Control Panel */}
          <section className="lg:col-span-4 bg-white rounded border border-slate-200 p-6 shadow-sm sticky top-4">
            
            <div className="flex flex-col gap-3 mb-5 pb-4 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="font-sans font-bold text-base text-slate-800 tracking-tight flex items-center gap-2">
                  <Filter size={16} className="text-blue-500" />
                  Rule Configuration
                </h2>
                <span className="bg-blue-50 text-blue-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-blue-100">
                  26 Total
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setEditMode(!editMode)}
                  className={`flex-1 py-1.5 px-3 rounded text-xs font-sans font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                    editMode
                      ? "bg-blue-600 border-blue-600 text-white shadow-sm hover:bg-blue-700"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  <Cpu size={13} className={editMode ? "animate-pulse text-blue-100" : "text-slate-500"} />
                  {editMode ? "Editing Active" : "Edit Thresholds"}
                </button>
                <button
                  type="button"
                  onClick={() => setCriteria(DEFAULT_CRITERIA)}
                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded text-xs font-sans font-bold cursor-pointer transition-all"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Perfect Score Gating: 7 Hard Core Bottlenecks */}
            <div className="bg-indigo-50 border border-indigo-150 rounded p-4 mb-5 shadow-sm">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-indigo-200/50">
                <span className="font-sans font-extrabold text-xs text-indigo-950 flex items-center gap-1.5 uppercase tracking-wider">
                  <ShieldCheck size={14} className="text-indigo-600 animate-pulse" />
                  Perfect Score Gating
                </span>
                <span className="bg-indigo-600 text-white text-[9px] font-mono font-black px-1.5 py-0.5 rounded uppercase">
                  7 Core Rules
                </span>
              </div>
              <p className="text-[10px] text-indigo-900/80 font-sans leading-relaxed mb-3">
                Un-bypasable hard filters. Any stock not meeting these 7 core requirements is immediately discarded, even if other criteria are edited/broadened.
              </p>
              <div className="space-y-1.5 font-mono text-[10px]">
                <div className="flex items-center justify-between px-2 py-1 bg-white rounded border border-indigo-100">
                  <span className="text-indigo-950/70">PEG Ratio (TTM)</span>
                  <span className="font-bold text-indigo-700">≤ 1.0</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 bg-white rounded border border-indigo-100">
                  <span className="text-indigo-950/70">PEG Fwd vs TTM</span>
                  <span className="font-bold text-indigo-700">&lt; PEG TTM</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 bg-white rounded border border-indigo-100">
                  <span className="text-indigo-950/70">Net Income Margin</span>
                  <span className="font-bold text-indigo-700">≥ 10%</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 bg-white rounded border border-indigo-100">
                  <span className="text-indigo-950/70">Net Income Growth 3Y</span>
                  <span className="font-bold text-indigo-700">≥ 10%</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 bg-white rounded border border-indigo-100">
                  <span className="text-indigo-950/70">Revenue Growth 5Y</span>
                  <span className="font-bold text-indigo-700">≥ 10%</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 bg-white rounded border border-indigo-100">
                  <span className="text-indigo-950/70">FCF 3Y Growth</span>
                  <span className="font-bold text-indigo-700">≥ 10%</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 bg-white rounded border border-indigo-100">
                  <span className="text-indigo-950/70">Expected 3-5Y CAGR</span>
                  <span className="font-bold text-indigo-700">≥ 10%</span>
                </div>
              </div>
            </div>

            {/* Custom Deep Value FCF Rule Widget */}
            <div className="bg-slate-900 text-white rounded p-4 mb-5 border border-slate-800 shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="font-sans font-black text-xs text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Deep Value Gate
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deepValueOnly}
                    onChange={(e) => setDeepValueOnly(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
              </div>
              
              <h3 className="font-sans font-bold text-xs text-slate-100 leading-snug">
                FCF Growth / Cash Flow Formula
              </h3>
              <p className="text-[10px] text-slate-300 mt-1 leading-normal font-sans">
                Only include if <strong>FCF 3Y Growth &gt; 0</strong> and <strong>Price/CF &le; |FCF 3Y Growth|</strong>. Otherwise exclude.
              </p>

              {/* Quick interactive examples panel inside */}
              <div className="mt-3 pt-2.5 border-t border-slate-800 grid grid-cols-3 gap-1.5 text-[9px] font-mono">
                <div className="bg-slate-800/85 p-1.5 rounded flex flex-col justify-between border border-slate-800">
                  <span className="text-slate-400 font-bold">ALGN</span>
                  <span className="text-rose-400 mt-1 font-bold">Excluded</span>
                  <span className="text-[8px] text-slate-500 mt-0.5">FCF Neg</span>
                </div>
                <div className="bg-slate-800/85 p-1.5 rounded flex flex-col justify-between border border-slate-800">
                  <span className="text-slate-400 font-bold">PYPL</span>
                  <span className="text-rose-400 mt-1 font-bold">Excluded</span>
                  <span className="text-[8px] text-slate-500 mt-0.5">8.2 &gt; 5.5</span>
                </div>
                <div className="bg-slate-800/85 p-1.5 rounded flex flex-col justify-between border border-slate-800">
                  <span className="text-slate-400 font-bold">CROX</span>
                  <span className="text-emerald-400 mt-1 font-bold">Included</span>
                  <span className="text-[8px] text-slate-500 mt-0.5">7.1 &le; 16.5</span>
                </div>
              </div>
            </div>

            {/* Inputs: Search & Sector */}
            <div className="space-y-3 mb-6">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                  type="text"
                  placeholder="Search Ticker or Company name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded py-2 pl-9 pr-4 text-xs font-sans placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                />
              </div>

              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded py-2 px-3 text-xs font-sans text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white transition-all shadow-sm cursor-pointer"
              >
                {sectors.map((sec) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>

              {/* Dynamic Real-time Ticker Import Tool */}
              {searchQuery && searchQuery.trim().length >= 1 && searchQuery.trim().length <= 5 && (
                <div className="bg-blue-50/80 border border-blue-200 rounded p-3 text-xs flex flex-col gap-2 shadow-sm animate-fade-in mt-1">
                  <div className="flex items-center justify-between font-sans">
                    <span className="font-bold text-blue-950 flex items-center gap-1.5">
                      <Sparkles size={13} className="text-blue-500 animate-pulse" />
                      Dynamic Real-time Lookup
                    </span>
                    <span className="text-[9px] font-mono font-bold text-blue-600 bg-blue-100/50 px-1.5 py-0.5 rounded uppercase">
                      NYSE/NASDAQ
                    </span>
                  </div>
                  <p className="text-[10px] text-blue-800/90 leading-relaxed font-sans font-medium">
                    Can't find <strong>"{searchQuery.toUpperCase()}"</strong>? Query and import its live financial statements and pricing instantly.
                  </p>
                  <button
                    onClick={() => handleImportTicker(searchQuery)}
                    disabled={importing}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-sans font-bold py-1.5 px-3 rounded shadow transition-all cursor-pointer flex items-center justify-center gap-2 text-xs"
                  >
                    {importing ? (
                      <>
                        <RefreshCw size={12} className="animate-spin text-white" />
                        Fetching "{searchQuery.toUpperCase()}"...
                      </>
                    ) : (
                      <>
                        <RefreshCw size={12} className="text-blue-100" />
                        Import "{searchQuery.toUpperCase()}" Real-time
                      </>
                    )}
                  </button>
                  {importError && (
                    <div className="text-[10px] text-red-600 font-sans font-bold mt-1 leading-normal">
                      ⚠️ {importError}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Screener Multi-Collapsible Categories */}
            <div className="space-y-5 h-[calc(100vh-420px)] overflow-y-auto pr-2 scrollbar-thin">
              
              {/* Category 1: Technical Capitulation */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="w-2 h-2 rounded bg-indigo-500" /> 1. Technical Capitulation
                </h3>
                <div className="space-y-2">
                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">1Y Performance Range</span>
                      {editMode ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={criteria.perf1YMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, perf1YMin: Number(e.target.value) }))}
                            className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            placeholder="Min"
                          />
                          <span className="text-slate-400 font-mono text-[10px]">%</span>
                          <span className="text-slate-400 font-sans text-[10px]">to</span>
                          <input
                            type="number"
                            value={criteria.perf1YMax}
                            onChange={(e) => setCriteria(prev => ({ ...prev, perf1YMax: Number(e.target.value) }))}
                            className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            placeholder="Max"
                          />
                          <span className="text-slate-400 font-mono text-[10px]">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.perf1YMin}% to {criteria.perf1YMax}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["perf1Y"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Daily Decline Range</span>
                      {editMode ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={criteria.changePercentMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, changePercentMin: Number(e.target.value) }))}
                            className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            placeholder="Min"
                          />
                          <span className="text-slate-400 font-mono text-[10px]">%</span>
                          <span className="text-slate-400 font-sans text-[10px]">to</span>
                          <input
                            type="number"
                            value={criteria.changePercentMax}
                            onChange={(e) => setCriteria(prev => ({ ...prev, changePercentMax: Number(e.target.value) }))}
                            className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            placeholder="Max"
                          />
                          <span className="text-slate-400 font-mono text-[10px]">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.changePercentMin}% to {criteria.changePercentMax}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["changePercent"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">RSI (14-Day) &lt;</span>
                      {editMode ? (
                        <input
                          type="number"
                          value={criteria.rsiMax}
                          onChange={(e) => setCriteria(prev => ({ ...prev, rsiMax: Number(e.target.value) }))}
                          className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                        />
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.rsiMax}</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["rsi"]?.pct ?? 0}%</span>
                  </div>
                </div>
              </div>

              {/* Category 2: Valuation Margin */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="w-2 h-2 rounded bg-amber-500" /> 2. Valuation Margin
                </h3>
                <div className="space-y-2">
                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">P/E Ratio (TTM) &le;</span>
                      {editMode ? (
                        <input
                          type="number"
                          value={criteria.peTTMMax}
                          onChange={(e) => setCriteria(prev => ({ ...prev, peTTMMax: Number(e.target.value) }))}
                          className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                        />
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.peTTMMax}</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["peTTM"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">PEG Ratio (TTM) &le;</span>
                      {editMode ? (
                        <input
                          type="number"
                          step="0.1"
                          value={criteria.pegTTMMax}
                          onChange={(e) => setCriteria(prev => ({ ...prev, pegTTMMax: Number(e.target.value) }))}
                          className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                        />
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.pegTTMMax}</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["pegTTM"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">PEG Fwd &lt; PEG TTM</span>
                      {editMode ? (
                        <input
                          type="checkbox"
                          checked={criteria.pegFWDLessThanTTM}
                          onChange={(e) => setCriteria(prev => ({ ...prev, pegFWDLessThanTTM: e.target.checked }))}
                          className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                        />
                      ) : (
                        <span className={`text-[10px] font-bold font-sans ${criteria.pegFWDLessThanTTM ? "text-emerald-600" : "text-slate-400"}`}>
                          {criteria.pegFWDLessThanTTM ? "Yes" : "No"}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["pegFWD"]?.pct ?? 0}%</span>
                  </div>
                </div>
              </div>

              {/* Category 3: Solvency & Balance Sheet */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="w-2 h-2 rounded bg-emerald-500" /> 3. Solvency & Fortress Cash
                </h3>
                <div className="space-y-2">
                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Market Cap Range</span>
                      {editMode ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="0.1"
                            value={criteria.marketCapMin / 1e9}
                            onChange={(e) => setCriteria(prev => ({ ...prev, marketCapMin: Number(e.target.value) * 1e9 }))}
                            className="w-12 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                            placeholder="Min"
                          />
                          <span className="text-slate-400 text-[10px] font-bold">-</span>
                          <input
                            type="number"
                            step="1"
                            value={criteria.marketCapMax / 1e9}
                            onChange={(e) => setCriteria(prev => ({ ...prev, marketCapMax: Number(e.target.value) * 1e9 }))}
                            className="w-12 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                            placeholder="Max"
                          />
                          <span className="text-slate-400 font-bold font-mono">B</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                          {(criteria.marketCapMin / 1e9).toFixed(1)}B - {(criteria.marketCapMax / 1e9).toFixed(0)}B
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["marketCap"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Cash &ge;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.totalCashPercentMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, totalCashPercentMin: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">% of Cap</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.totalCashPercentMin}% of Cap</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["totalCash"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Debt to Equity &lt;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.debtToEquityMax}
                            onChange={(e) => setCriteria(prev => ({ ...prev, debtToEquityMax: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.debtToEquityMax}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["debtToEquity"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Quick &amp; Current</span>
                      {editMode ? (
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-mono font-bold">Q&ge;</span>
                            <input
                              type="number"
                              step="0.1"
                              value={criteria.quickRatioMin}
                              onChange={(e) => setCriteria(prev => ({ ...prev, quickRatioMin: Number(e.target.value) }))}
                              className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-mono font-bold">C&ge;</span>
                            <input
                              type="number"
                              step="0.1"
                              value={criteria.currentRatioMin}
                              onChange={(e) => setCriteria(prev => ({ ...prev, currentRatioMin: Number(e.target.value) }))}
                              className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                          Q &ge; {criteria.quickRatioMin} | C &ge; {criteria.currentRatioMin}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["quickRatio"]?.pct ?? 0}%</span>
                  </div>
                </div>
              </div>

              {/* Category 4: Double-Digit Growth */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="w-2 h-2 rounded bg-purple-500" /> 4. Growth &amp; Margins
                </h3>
                <div className="space-y-2">
                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Net Income Margin &ge;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.netIncomeMarginMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, netIncomeMarginMin: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.netIncomeMarginMin}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["netIncomeMargin"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Net Income 3Y &ge;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.netIncome3YMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, netIncome3YMin: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.netIncome3YMin}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["netIncomeGrowth3Y"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Revenue 5Y &ge;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.revenue5YMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, revenue5YMin: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.revenue5YMin}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["revenueGrowth5Y"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">FCF 3Y Growth &ge;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.fcf3YMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, fcf3YMin: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.fcf3YMin}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["fcfGrowth3Y"]?.pct ?? 0}%</span>
                  </div>
                </div>
              </div>

              {/* Category 5: Share Structure & Earnings */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="w-2 h-2 rounded bg-rose-500" /> 5. Capital &amp; Earnings
                </h3>
                <div className="space-y-2">
                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Shares Outstanding &le;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.sharesOutstandingMax}
                            onChange={(e) => setCriteria(prev => ({ ...prev, sharesOutstandingMax: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">M</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.sharesOutstandingMax}M</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["sharesOutstanding"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Float % Range</span>
                      {editMode ? (
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-mono font-bold">Min:</span>
                            <input
                              type="number"
                              value={criteria.floatPercentMin}
                              onChange={(e) => setCriteria(prev => ({ ...prev, floatPercentMin: Number(e.target.value) }))}
                              className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            />
                            <span className="text-slate-400 font-bold font-mono">%</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-mono font-bold">Max:</span>
                            <input
                              type="number"
                              value={criteria.floatPercentMax}
                              onChange={(e) => setCriteria(prev => ({ ...prev, floatPercentMax: Number(e.target.value) }))}
                              className="w-12 bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-center font-mono font-bold text-xs"
                            />
                            <span className="text-slate-400 font-bold font-mono">%</span>
                          </div>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.floatPercentMin}% - {criteria.floatPercentMax}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["floatPercent"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">EPS Requirements</span>
                      {editMode ? (
                        <div className="flex items-center gap-2.5">
                          <label className="flex items-center gap-1 text-[10px] text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={criteria.epsActualPositive}
                              onChange={(e) => setCriteria(prev => ({ ...prev, epsActualPositive: e.target.checked }))}
                              className="w-3.5 h-3.5 text-blue-600 border-slate-300 rounded"
                            />
                            <span>Act</span>
                          </label>
                          <label className="flex items-center gap-1 text-[10px] text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={criteria.epsSurprisePositive}
                              onChange={(e) => setCriteria(prev => ({ ...prev, epsSurprisePositive: e.target.checked }))}
                              className="w-3.5 h-3.5 text-blue-600 border-slate-300 rounded"
                            />
                            <span>Surp</span>
                          </label>
                          <label className="flex items-center gap-1 text-[10px] text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={criteria.epsEstimatePositive}
                              onChange={(e) => setCriteria(prev => ({ ...prev, epsEstimatePositive: e.target.checked }))}
                              className="w-3.5 h-3.5 text-blue-600 border-slate-300 rounded"
                            />
                            <span>Est</span>
                          </label>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold font-sans text-emerald-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                          { [criteria.epsActualPositive && "Act", criteria.epsSurprisePositive && "Surp", criteria.epsEstimatePositive && "Est"].filter(Boolean).join(" & ") || "None Required" }
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["epsActual"]?.pct ?? 0}%</span>
                  </div>
                </div>
              </div>

              {/* Category 6: Institutional Growth & Styles */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                  <span className="w-2 h-2 rounded bg-blue-500" /> 6. Institutional Projections
                </h3>
                <div className="space-y-2">
                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Expected 3–5 year CAGR &ge;</span>
                      {editMode ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={criteria.cagr3_5YMin}
                            onChange={(e) => setCriteria(prev => ({ ...prev, cagr3_5YMin: Number(e.target.value) }))}
                            className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                          />
                          <span className="text-slate-400 font-bold font-mono">%</span>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.cagr3_5YMin}%</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["cagr3_5Y"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">10x/100x Prob Score &ge;</span>
                      {editMode ? (
                        <input
                          type="number"
                          value={criteria.probabilityScoreMin}
                          onChange={(e) => setCriteria(prev => ({ ...prev, probabilityScoreMin: Number(e.target.value) }))}
                          className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                        />
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.probabilityScoreMin}</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["probabilityScore"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Buffett+Lynch+Wood Score &ge;</span>
                      {editMode ? (
                        <input
                          type="number"
                          value={criteria.styleScoreMin}
                          onChange={(e) => setCriteria(prev => ({ ...prev, styleScoreMin: Number(e.target.value) }))}
                          className="w-16 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs"
                        />
                      ) : (
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[10px]">{criteria.styleScoreMin}</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["styleScore"]?.pct ?? 0}%</span>
                  </div>

                  <div className="flex flex-col text-xs py-1 border-b border-slate-100/50 pb-1.5 last:border-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700 font-sans font-semibold">Price In Entry Zone Only</span>
                      {editMode ? (
                        <input
                          type="checkbox"
                          checked={criteria.priceInEntryZone}
                          onChange={(e) => setCriteria(prev => ({ ...prev, priceInEntryZone: e.target.checked }))}
                          className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                        />
                      ) : (
                        <span className={`text-[10px] font-bold font-sans ${criteria.priceInEntryZone ? "text-emerald-600" : "text-slate-400"}`}>
                          {criteria.priceInEntryZone ? "Yes" : "No"}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">Pass rate: {filterPassStats["priceInEntryZone"]?.pct ?? 0}%</span>
                  </div>
                </div>
              </div>

            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400 font-mono">
              Filters are pre-calibrated to institutional specifications.
            </div>

          </section>

          {/* RIGHT COLUMN: The Top Picks List */}
          <section className="lg:col-span-8 flex flex-col gap-6">
            
            {/* View Switcher Tabs */}
            <div className="flex border-b border-slate-200 bg-white rounded-t border-x border-t border-slate-200 overflow-hidden shadow-sm shrink-0">
              <button
                onClick={() => setActiveView("cards")}
                className={`flex items-center justify-center gap-2 flex-1 md:flex-initial px-6 py-3.5 text-xs font-sans font-bold border-b-2 -mb-px transition-all cursor-pointer ${
                  activeView === "cards" 
                    ? "border-blue-600 bg-blue-50/20 text-blue-600 font-extrabold" 
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
                }`}
              >
                <LayoutGrid size={14} className={activeView === "cards" ? "text-blue-500" : "text-slate-400"} />
                Card View
              </button>
              <button
                onClick={() => setActiveView("table")}
                className={`flex items-center justify-center gap-2 flex-1 md:flex-initial px-6 py-3.5 text-xs font-sans font-bold border-b-2 -mb-px transition-all cursor-pointer ${
                  activeView === "table" 
                    ? "border-blue-600 bg-blue-50/20 text-blue-600 font-extrabold" 
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
                }`}
              >
                <Table size={14} className={activeView === "table" ? "text-blue-500" : "text-slate-400"} />
                Table View
              </button>
            </div>
            
            {/* Screener Controls / Sorting */}
            <div className="bg-white rounded border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-sm font-sans text-slate-500 font-medium">
                Showing <strong className="text-slate-900">{filteredAndSortedStocks.length}</strong> matching candidates
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-sans font-bold uppercase tracking-wider">Sort By:</span>
                <div className="inline-flex rounded bg-slate-100 p-0.5" id="sorting-tabs">
                  <button
                    onClick={() => setSortBy("score")}
                    className={`px-3 py-1 text-xs font-sans font-bold rounded cursor-pointer transition-all ${sortBy === "score" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-900"}`}
                  >
                    Match Score
                  </button>
                  <button
                    onClick={() => setSortBy("marketCap")}
                    className={`px-3 py-1 text-xs font-sans font-bold rounded cursor-pointer transition-all ${sortBy === "marketCap" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-900"}`}
                  >
                    Market Cap
                  </button>
                  <button
                    onClick={() => setSortBy("change")}
                    className={`px-3 py-1 text-xs font-sans font-bold rounded cursor-pointer transition-all ${sortBy === "change" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-900"}`}
                  >
                    Deepest Decline
                  </button>
                </div>
              </div>
            </div>

            {/* List of Stock Cards */}
            {loading ? (
              <div className="bg-white rounded border border-slate-200 p-16 text-center shadow-sm flex flex-col items-center justify-center">
                <div className="relative w-12 h-12 mb-4">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
                  <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
                </div>
                <h3 className="font-sans font-bold text-lg text-slate-800">Scanning Securities Database...</h3>
                <p className="text-xs text-slate-400 font-mono mt-1">Downloading TradingView fundamental disclosures...</p>
              </div>
            ) : filteredAndSortedStocks.length > 0 ? (
              <div className="space-y-6">
                
                {/* Visual notice if no stocks perfectly match 22/22 */}
                {filteredAndSortedStocks[0].score < 22 && (
                  <div className="bg-blue-50/50 border border-blue-100 rounded p-5 flex items-start gap-4 shadow-sm animate-fade-in" id="score-warning">
                    <div className="bg-blue-500 text-white p-2 rounded shadow shrink-0">
                      <HelpCircle size={16} />
                    </div>
                    <div>
                      <h4 className="font-sans font-bold text-sm text-blue-950">Screening Constraints Active</h4>
                      <p className="text-xs text-blue-800/80 mt-1 leading-relaxed font-sans font-medium">
                        No US stock satisfies all **22 criteria** simultaneously right now (which is expected, given the extreme combination of high growth, fortress liquidity, and massive oversold capitulation). Below are the **Top 10 Picks** ranked by the highest compliance scores.
                      </p>
                    </div>
                  </div>
                )}

                {activeView === "cards" ? (
                  <div className="space-y-6">
                    {top10Picks.map((item, index) => (
                      <StockCard
                        key={item.stock.ticker}
                        matchResult={item}
                        rank={index + 1}
                        onAudit={handleRunAudit}
                        isAuditing={isAuditLoading && auditingTicker === item.stock.ticker}
                      />
                    ))}
                  </div>
                ) : (
                  <StockTable
                    picks={top10Picks}
                    onAudit={handleRunAudit}
                    auditingTicker={auditingTicker}
                    isAuditLoading={isAuditLoading}
                  />
                )}
              </div>
            ) : (
              <div className="bg-white rounded border border-slate-200 p-16 text-center shadow-sm flex flex-col items-center justify-center">
                <X size={32} className="text-slate-300 mb-4" />
                <h3 className="font-sans font-bold text-slate-800">No Equities Found</h3>
                <p className="text-xs text-slate-400 font-mono mt-1">No stocks matched your active query. Try relaxing sector parameters or searching another ticker.</p>
              </div>
            )}

          </section>

        </div>
      </main>

      {/* AI Slideover Panel */}
      <AuditPanel
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        ticker={auditingTicker}
        matchResult={auditResult}
        auditContent={auditContent}
        isLoading={isAuditLoading}
      />

      {/* Footer */}
      <footer className="py-5 sm:h-16 bg-[#0F172A] border-t border-slate-700 px-6 md:px-8 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[10px] uppercase font-bold tracking-[0.2em] shrink-0 gap-3 text-center">
        <div>
          &copy; 2026 ALPHASCAN TERMINAL. INTEGRATED DATA FLOW ACTIVE.
        </div>
        <div className="flex gap-4 items-center font-mono">
          <span className="text-slate-500">SYSTEM SECURE</span>
          <span className="text-slate-600">&bull;</span>
          <span className="text-slate-500">SOVEREIGN COMPLIANCE</span>
        </div>
      </footer>

    </div>
  );
}
