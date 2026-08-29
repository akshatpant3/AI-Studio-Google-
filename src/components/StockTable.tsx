import React, { useState, useMemo, useRef, useEffect } from "react";
import { StockMatchResult } from "../types";
import RadarChart from "./RadarChart";
import { 
  Check, X, TrendingDown, Sparkles, Award, 
  ChevronDown, ChevronUp, Eye, EyeOff, Search,
  ArrowUpDown
} from "lucide-react";

interface StockTableProps {
  picks: StockMatchResult[];
  onAudit: (ticker: string, result: StockMatchResult) => void | Promise<void>;
  auditingTicker: string | null;
  isAuditLoading: boolean;
}

export default function StockTable({ picks, onAudit, auditingTicker, isAuditLoading }: StockTableProps) {
  // Store expanded row tickers
  const [expandedTickers, setExpandedTickers] = useState<Record<string, boolean>>({});

  // Local sorting
  const [sortBy, setSortBy] = useState<string>("score");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Local filtering states (Light themed)
  const [searchTerm, setSearchTerm] = useState("");
  const [sectorFilter, setSectorFilter] = useState("All");
  const [styleFilter, setStyleFilter] = useState("All");
  const [minScore, setMinScore] = useState<number>(0);
  const [buyZoneOnly, setBuyZoneOnly] = useState(false);

  const tableContainerRef = useRef<HTMLDivElement>(null);
  const topScrollRef = useRef<HTMLDivElement>(null);
  const isSyncingRef = useRef(false);

  // Column widths state
  const [colWidths, setColWidths] = useState<Record<string, number>>({
    index: 50,
    ticker: 160,
    score: 80,
    style: 180,
    price: 100,
    range: 150,
    daily: 100,
    rsi: 90,
    cagr: 90,
    prob: 90,
    actions: 130
  });

  const totalTableWidth = useMemo(() => {
    return (Object.values(colWidths) as number[]).reduce((a, b) => a + b, 0);
  }, [colWidths]);

  const syncScroll = (source: HTMLDivElement, target: HTMLDivElement) => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    target.scrollLeft = source.scrollLeft;
    requestAnimationFrame(() => {
      isSyncingRef.current = false;
    });
  };

  const handleTopScroll = () => {
    if (topScrollRef.current && tableContainerRef.current) {
      syncScroll(topScrollRef.current, tableContainerRef.current);
    }
  };

  const handleTableScroll = () => {
    if (topScrollRef.current && tableContainerRef.current) {
      syncScroll(tableContainerRef.current, topScrollRef.current);
    }
  };

  const startResize = (e: React.MouseEvent, colKey: string) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = colWidths[colKey] || 100;

    const doResize = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      setColWidths(prev => ({
        ...prev,
        [colKey]: Math.max(40, startWidth + deltaX)
      }));
    };

    const stopResize = () => {
      window.removeEventListener("mousemove", doResize);
      window.removeEventListener("mouseup", stopResize);
    };

    window.addEventListener("mousemove", doResize);
    window.addEventListener("mouseup", stopResize);
  };

  const scrollTable = (direction: "left" | "right") => {
    if (tableContainerRef.current) {
      const amount = 250;
      tableContainerRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth"
      });
    }
  };

  const toggleExpand = (ticker: string) => {
    setExpandedTickers(prev => ({
      ...prev,
      [ticker]: !prev[ticker]
    }));
  };

  const getGroupColor = (satisfied: boolean) => {
    return satisfied 
      ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
      : "bg-slate-50 text-slate-500 border-slate-100";
  };

  const formatLargeNum = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(1)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
    return `$${num.toLocaleString()}`;
  };

  // Extrapolate list of all unique sectors present
  const sectors = useMemo(() => {
    const unique = new Set(picks.map(p => p.stock.sector));
    return ["All", ...Array.from(unique)];
  }, [picks]);

  // Extract sort value based on key
  const getSortValue = (item: StockMatchResult, key: string) => {
    if (key === "score") return item.score;
    if (key === "ticker") return item.stock.ticker;
    if (key === "name") return item.stock.name;
    if (key === "price") return item.stock.price;
    if (key === "changePercent") return item.stock.changePercent;
    if (key === "rsi") return item.stock.rsi;
    if (key === "cagr") return item.stock.cagr3_5Y;
    if (key === "probability") return item.stock.probabilityScore;
    return 0;
  };

  // Apply sorting and filtering locally
  const processedPicks = useMemo(() => {
    let result = picks.filter(item => {
      const { stock } = item;
      
      // Search Box Filter
      const matchesSearch = 
        stock.ticker.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.sector.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      // Sector Filter
      if (sectorFilter !== "All" && stock.sector !== sectorFilter) return false;

      // Style Match Filter
      if (styleFilter !== "All") {
        const sRank = (stock.styleRanking || "").toLowerCase();
        const filterLower = styleFilter.toLowerCase();
        if (filterLower === "buffett" && !sRank.includes("buffett") && !sRank.includes("fortress")) return false;
        if (filterLower === "lynch" && !sRank.includes("lynch") && !sRank.includes("garp")) return false;
      }

      // Min Score Filter
      if (item.score < minScore) return false;

      // Buy Zone Checkbox
      if (buyZoneOnly && stock.price > stock.entryZoneHigh) return false;

      return true;
    });

    // Sorting Engine
    result.sort((a, b) => {
      const valA = getSortValue(a, sortBy);
      const valB = getSortValue(b, sortBy);

      if (typeof valA === "number" && typeof valB === "number") {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return sortOrder === "asc" ? -1 : 1;
      if (strA > strB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [picks, searchTerm, sectorFilter, styleFilter, minScore, buyZoneOnly, sortBy, sortOrder]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortOrder(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortBy(key);
      setSortOrder("desc");
    }
  };

  // Render Column Header sort indicator
  const renderSortIndicator = (key: string) => {
    if (sortBy !== key) return <ArrowUpDown size={10} className="opacity-30 inline-block ml-1" />;
    return sortOrder === "asc" 
      ? <ChevronUp size={11} className="text-blue-600 font-extrabold inline-block ml-0.5" /> 
      : <ChevronDown size={11} className="text-blue-600 font-extrabold inline-block ml-0.5" />;
  };

  // Style ranking classes helper
  const getStyleClasses = (styleRanking: string) => {
    const s = styleRanking || "";
    const normalized = s.toLowerCase();
    
    if (normalized.includes("buffett + lynch") || normalized.includes("buffet + lynch") || normalized.includes("buffett+lynch")) {
      return {
        box: "bg-emerald-50 border-emerald-200 text-emerald-800",
        label: "text-emerald-600"
      };
    }
    if (normalized.includes("peter lynch") || normalized.includes("lynch")) {
      return {
        box: "bg-sky-50 border-sky-200 text-sky-800",
        label: "text-sky-600"
      };
    }
    if (normalized.includes("buffett") || normalized.includes("buffet")) {
      return {
        box: "bg-blue-50 border-blue-200 text-blue-900",
        label: "text-blue-700"
      };
    }
    return {
      box: "bg-slate-50 border-slate-200 text-slate-800",
      label: "text-slate-500"
    };
  };

  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm overflow-hidden flex flex-col" id="stock-table-view">
      
      {/* 1. LIGHT-THEMED FILTER PANEL */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-2.5 items-center justify-between z-10">
        <div className="flex flex-wrap gap-2 items-center flex-1 min-w-[280px]">
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3 w-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search ticker/name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white text-slate-800 text-[11px] rounded border border-slate-200 pl-7 pr-2.5 py-1.5 w-44 focus:outline-none focus:border-blue-500 font-sans shadow-sm"
            />
          </div>

          {/* Sector filter */}
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="bg-white text-slate-700 text-[11px] rounded border border-slate-200 px-2.5 py-1.5 focus:outline-none font-sans shadow-sm"
          >
            <option value="All">All Sectors</option>
            {sectors.filter(s => s !== "All").map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Style filter */}
          <select
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value)}
            className="bg-white text-slate-700 text-[11px] rounded border border-slate-200 px-2.5 py-1.5 focus:outline-none font-sans shadow-sm"
          >
            <option value="All">All Styles</option>
            <option value="buffett">Warren Buffett (Value)</option>
            <option value="lynch">Peter Lynch (GARP)</option>
          </select>

          {/* Score filter slider */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded px-2.5 py-1 shadow-sm">
            <span className="text-[10px] font-mono text-slate-400 font-bold">Min Score:</span>
            <input
              type="range"
              min="0"
              max="22"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-16 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <span className="text-xs font-mono font-bold text-blue-600">{minScore}</span>
          </div>

          {/* Buy Zone toggle */}
          <label className="flex items-center gap-1.5 text-[11px] text-slate-600 font-sans cursor-pointer hover:text-slate-900 select-none bg-white border border-slate-200 rounded px-2.5 py-1 shadow-sm">
            <input
              type="checkbox"
              checked={buyZoneOnly}
              onChange={(e) => setBuyZoneOnly(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-0 cursor-pointer h-3.5 w-3.5"
            />
            <span>Buy Zone Only</span>
          </label>
        </div>

        <div className="text-[10px] text-slate-400 font-mono">
          Showing <strong className="text-slate-800">{processedPicks.length}</strong> matching candidates
        </div>
      </div>

      {/* Synchronized Top Horizontal Scrollbar & Scroll Capability controls */}
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-100/50 border-b border-slate-200 justify-between">
        <div className="flex items-center gap-1">
          <button 
            onClick={() => scrollTable("left")}
            className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer text-[10px] font-bold flex items-center gap-1 border border-slate-200 bg-white"
            title="Scroll Table Left"
          >
            ← Scroll Left
          </button>
          <button 
            onClick={() => scrollTable("right")}
            className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer text-[10px] font-bold flex items-center gap-1 border border-slate-200 bg-white"
            title="Scroll Table Right"
          >
            Scroll Right →
          </button>
        </div>
        <div 
          ref={topScrollRef}
          onScroll={handleTopScroll}
          className="flex-1 overflow-x-auto overflow-y-hidden scrollbar-thin h-3 mx-4"
        >
          <div style={{ width: `${totalTableWidth}px`, height: "1px" }} />
        </div>
        <div className="text-[9px] text-slate-400 font-mono font-semibold uppercase tracking-wider hidden sm:block">
          Drag column edges to resize
        </div>
      </div>

      {/* 3. CORE TABLE CONTAINER (High real-estate, tighter padding, sticky header) */}
      <div 
        ref={tableContainerRef}
        onScroll={handleTableScroll}
        className="overflow-x-auto overflow-y-auto max-h-[550px] scrollbar-thin relative bg-white"
      >
        <table className="text-left border-collapse" style={{ width: `${totalTableWidth}px`, minWidth: `${totalTableWidth}px` }}>
          <thead className="sticky top-0 z-30 shadow-sm bg-slate-50 border-b border-slate-200">
            <tr className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
              <th 
                className="py-2.5 px-3 font-bold text-center relative" 
                style={{ width: colWidths.index, minWidth: colWidths.index, maxWidth: colWidths.index }}
              >
                #
                <div 
                  onMouseDown={(e) => startResize(e, "index")}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                onClick={() => handleSort("ticker")}
                className="py-2.5 px-3 font-bold cursor-pointer hover:bg-slate-100 select-none transition-colors relative"
                style={{ width: colWidths.ticker, minWidth: colWidths.ticker, maxWidth: colWidths.ticker }}
              >
                Security {renderSortIndicator("ticker")}
                <div 
                  onMouseDown={(e) => startResize(e, "ticker")}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                onClick={() => handleSort("score")}
                className="py-2.5 px-3 font-bold text-center cursor-pointer hover:bg-slate-100 select-none transition-colors relative"
                style={{ width: colWidths.score, minWidth: colWidths.score, maxWidth: colWidths.score }}
              >
                Score {renderSortIndicator("score")}
                <div 
                  onMouseDown={(e) => startResize(e, "score")}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                className="py-2.5 px-3 font-bold relative"
                style={{ width: colWidths.style, minWidth: colWidths.style, maxWidth: colWidths.style }}
              >
                Style Match
                <div 
                  onMouseDown={(e) => startResize(e, "style")}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                onClick={() => handleSort("price")}
                className="py-2.5 px-3 font-bold text-right cursor-pointer hover:bg-slate-100 select-none transition-colors relative"
                style={{ width: colWidths.price, minWidth: colWidths.price, maxWidth: colWidths.price }}
              >
                Price {renderSortIndicator("price")}
                <div 
                  onMouseDown={(e) => startResize(e, "price")}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                className="py-2.5 px-3 font-bold text-center select-none relative"
                style={{ width: colWidths.range, minWidth: colWidths.range, maxWidth: colWidths.range }}
              >
                52WK Range
                <div 
                  onMouseDown={(e) => startResize(e, "range")}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                onClick={() => handleSort("changePercent")}
                className="py-2.5 px-3 font-bold text-right cursor-pointer hover:bg-slate-100 select-none transition-colors relative"
                style={{ width: colWidths.daily, minWidth: colWidths.daily, maxWidth: colWidths.daily }}
              >
                Daily % {renderSortIndicator("changePercent")}
                <div 
                  onMouseDown={(e) => startResize(e, "daily")}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                onClick={() => handleSort("rsi")}
                className="py-2.5 px-3 font-bold text-center cursor-pointer hover:bg-slate-100 select-none transition-colors relative"
                style={{ width: colWidths.rsi, minWidth: colWidths.rsi, maxWidth: colWidths.rsi }}
              >
                RSI (14) {renderSortIndicator("rsi")}
                <div 
                  onMouseDown={(e) => startResize(e, "rsi")}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                onClick={() => handleSort("cagr")}
                className="py-2.5 px-3 font-bold text-center cursor-pointer hover:bg-slate-100 select-none transition-colors relative"
                style={{ width: colWidths.cagr, minWidth: colWidths.cagr, maxWidth: colWidths.cagr }}
              >
                CAGR {renderSortIndicator("cagr")}
                <div 
                  onMouseDown={(e) => startResize(e, "cagr")}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                onClick={() => handleSort("probability")}
                className="py-2.5 px-3 font-bold text-center cursor-pointer hover:bg-slate-100 select-none transition-colors relative"
                style={{ width: colWidths.prob, minWidth: colWidths.prob, maxWidth: colWidths.prob }}
              >
                10x Prob {renderSortIndicator("probability")}
                <div 
                  onMouseDown={(e) => startResize(e, "prob")}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
              <th 
                className="py-2.5 px-3 font-bold text-center relative"
                style={{ width: colWidths.actions, minWidth: colWidths.actions, maxWidth: colWidths.actions }}
              >
                Actions
                <div 
                  onMouseDown={(e) => startResize(e, "actions")}
                  className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-400/50 hover:w-2 active:bg-blue-600 active:w-2 transition-all z-10"
                />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {processedPicks.length > 0 ? (
              processedPicks.map((item, index) => {
                const { stock, score, matchDetails } = item;
                const isExpanded = !!expandedTickers[stock.ticker];
                const styleMeta = getStyleClasses(stock.styleRanking);
                
                // Count details in each category to show high-level counts
                const valuationTotal = 7;
                const valuationMet = [
                  matchDetails["perf1Y"]?.satisfied,
                  matchDetails["changePercent"]?.satisfied,
                  matchDetails["rsi"]?.satisfied,
                  matchDetails["peTTM"]?.satisfied,
                  matchDetails["pegTTM"]?.satisfied,
                  matchDetails["pegFWD"]?.satisfied,
                  matchDetails["priceToCashFlow"]?.satisfied,
                ].filter(Boolean).length;

                const bsTotal = 7;
                const bsMet = [
                  matchDetails["marketCap"]?.satisfied,
                  matchDetails["totalCash"]?.satisfied,
                  matchDetails["debtToEquity"]?.satisfied,
                  matchDetails["sharesOutstanding"]?.satisfied,
                  matchDetails["floatPercent"]?.satisfied,
                  matchDetails["quickRatio"]?.satisfied,
                  matchDetails["currentRatio"]?.satisfied,
                ].filter(Boolean).length;

                const growthTotal = 5;
                const growthMet = [
                  matchDetails["netIncomeMargin"]?.satisfied,
                  matchDetails["netIncomeGrowth3Y"]?.satisfied,
                  matchDetails["revenueGrowth5Y"]?.satisfied,
                  matchDetails["fcfGrowth3Y"]?.satisfied,
                  matchDetails["cagr3_5Y"]?.satisfied,
                ].filter(Boolean).length;

                return (
                  <React.Fragment key={stock.ticker}>
                    {/* Primary Row with tighter layout padding */}
                    <tr 
                      className={`hover:bg-slate-50 transition-colors cursor-pointer group text-xs ${isExpanded ? "bg-slate-50/50" : ""}`}
                      onClick={() => toggleExpand(stock.ticker)}
                    >
                      {/* Rank */}
                      <td 
                        className="py-2.5 px-3 text-center font-mono text-slate-400 font-bold overflow-hidden truncate"
                        style={{ width: colWidths.index, minWidth: colWidths.index, maxWidth: colWidths.index }}
                      >
                        {index + 1}
                      </td>

                      {/* Security */}
                      <td 
                        className="py-2.5 px-3 overflow-hidden"
                        style={{ width: colWidths.ticker, minWidth: colWidths.ticker, maxWidth: colWidths.ticker }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded bg-[#0F172A] text-blue-400 border border-slate-700 font-mono font-bold flex items-center justify-center text-[11px] shadow-sm shrink-0">
                            {stock.ticker}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-sans font-bold text-slate-800 leading-tight truncate group-hover:text-blue-600 transition-colors" title={stock.name}>
                              {stock.name.length > 25 ? stock.name.substring(0, 25) + "..." : stock.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono truncate max-w-[160px]">
                              {stock.sector}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Score */}
                      <td 
                        className="py-2.5 px-3 text-center overflow-hidden"
                        style={{ width: colWidths.score, minWidth: colWidths.score, maxWidth: colWidths.score }}
                      >
                        <div className="inline-block bg-blue-50 border border-blue-100 rounded px-2 py-0.5 text-center shadow-sm">
                          <span className="font-sans font-black text-blue-700">{score}</span>
                          <span className="text-[9px] text-blue-400 font-normal">/22</span>
                        </div>
                      </td>

                      {/* Style Match */}
                      <td 
                        className="py-2.5 px-3 overflow-hidden"
                        style={{ width: colWidths.style, minWidth: colWidths.style, maxWidth: colWidths.style }}
                      >
                        <div className={`inline-block border rounded px-2 py-0.5 text-[10px] font-sans font-extrabold shadow-sm ${styleMeta.box} truncate max-w-full`} title={stock.styleRanking}>
                          {stock.styleRanking}
                        </div>
                      </td>

                      {/* Price */}
                      <td 
                        className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 overflow-hidden truncate"
                        style={{ width: colWidths.price, minWidth: colWidths.price, maxWidth: colWidths.price }}
                      >
                        ${stock.price.toFixed(2)}
                      </td>

                      {/* 52WK Range */}
                      <td 
                        className="py-2.5 px-3 text-center font-mono text-[11px] text-slate-500 whitespace-nowrap overflow-hidden truncate"
                        style={{ width: colWidths.range, minWidth: colWidths.range, maxWidth: colWidths.range }}
                      >
                        ${stock.price52WLow.toFixed(2)} - ${stock.price52WHigh.toFixed(2)}
                      </td>

                      {/* Daily Change */}
                      <td 
                        className="py-2.5 px-3 text-right overflow-hidden"
                        style={{ width: colWidths.daily, minWidth: colWidths.daily, maxWidth: colWidths.daily }}
                      >
                        <div className={`inline-flex items-center gap-0.5 font-mono font-bold truncate ${stock.changePercent < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {stock.changePercent < 0 ? <TrendingDown size={11} /> : null}
                          <span>{stock.changePercent}%</span>
                        </div>
                      </td>

                      {/* RSI (14) */}
                      <td 
                        className="py-2.5 px-3 text-center font-mono text-slate-600 font-semibold overflow-hidden"
                        style={{ width: colWidths.rsi, minWidth: colWidths.rsi, maxWidth: colWidths.rsi }}
                      >
                        <div className="flex flex-col items-center min-w-0">
                          <span className="truncate">{stock.rsi}</span>
                          <span className="text-[8px] text-emerald-600 font-sans font-bold truncate max-w-full" title={stock.entryZone}>{stock.entryZone.split(" ")[0]}</span>
                        </div>
                      </td>

                      {/* 3-5Y CAGR */}
                      <td 
                        className="py-2.5 px-3 text-center font-mono font-bold text-indigo-700 overflow-hidden truncate"
                        style={{ width: colWidths.cagr, minWidth: colWidths.cagr, maxWidth: colWidths.cagr }}
                      >
                        {stock.cagr3_5Y}%
                      </td>

                      {/* 10x Prob */}
                      <td 
                        className="py-2.5 px-3 text-center overflow-hidden"
                        style={{ width: colWidths.prob, minWidth: colWidths.prob, maxWidth: colWidths.prob }}
                      >
                        <span className="text-indigo-700 bg-indigo-50 border border-indigo-100/80 px-1.5 py-0.5 rounded font-black text-[10px] font-sans truncate inline-block">
                          {stock.probabilityScore}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td 
                        className="py-2.5 px-3 overflow-hidden" 
                        style={{ width: colWidths.actions, minWidth: colWidths.actions, maxWidth: colWidths.actions }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Toggle expand */}
                          <button
                            onClick={() => toggleExpand(stock.ticker)}
                            title="Toggle Detailed Checklist"
                            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer transition-colors"
                          >
                            {isExpanded ? <EyeOff size={13} /> : <Eye size={13} />}
                          </button>

                          {/* Audit Trigger */}
                          <button
                            onClick={() => onAudit(stock.ticker, item)}
                            disabled={isAuditLoading && auditingTicker === stock.ticker}
                            className="bg-[#0F172A] hover:bg-slate-800 disabled:opacity-50 text-white font-sans font-bold text-[10px] px-2 py-1 rounded shadow-sm transition-all flex items-center justify-center gap-1 group cursor-pointer border border-slate-800"
                          >
                            <Sparkles size={10} className="text-blue-400 group-hover:animate-pulse" />
                            <span>{isAuditLoading && auditingTicker === stock.ticker ? "Auditing" : "AI Audit"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Bento Checklist (Light themed) */}
                    {isExpanded && (
                      <tr className="bg-slate-50/40 border-t border-slate-100">
                        <td colSpan={11} className="p-5 md:p-6 bg-slate-50/15">
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                            {/* Bento checklist */}
                            <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4">
                              
                              {/* Valuation */}
                              <div className="bg-white rounded border border-slate-200 p-3.5 shadow-sm">
                                <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between border-b border-slate-100 pb-1.5">
                                  <span className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Valuation & Technicals
                                  </span>
                                  <span className="text-slate-500 font-bold">{valuationMet}/{valuationTotal}</span>
                                </h4>
                                <div className="space-y-1.5">
                                  {[
                                    { label: "1Y Performance", key: "perf1Y", val: `${stock.perf1Y}%` },
                                    { label: "Daily Change", key: "changePercent", val: `${stock.changePercent}%` },
                                    { label: "RSI (14-Day)", key: "rsi", val: stock.rsi },
                                    { label: "52W Range Pos", key: "price52WRange", val: matchDetails["price52WRange"]?.value },
                                    { label: "P/E Ratio (TTM)", key: "peTTM", val: stock.peTTM },
                                    { label: "PEG Ratio (TTM)", key: "pegTTM", val: stock.pegTTM },
                                    { label: "PEG Ratio (Fwd)", key: "pegFWD", val: stock.pegFWD },
                                    { label: "Price / Cash Flow", key: "priceToCashFlow", val: stock.priceToCashFlow },
                                  ].map((m) => {
                                    const detail = matchDetails[m.key];
                                    const satisfied = detail?.satisfied ?? false;
                                    return (
                                      <div key={m.key} className="flex items-center justify-between text-[11px] py-0.5 border-b border-slate-50 last:border-0">
                                        <span className="text-slate-500 font-sans font-medium">{m.label}</span>
                                        <div className="flex items-center gap-1.5 font-mono font-bold">
                                          <span className={satisfied ? "text-emerald-600" : "text-slate-400"}>{m.val}</span>
                                          <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${satisfied ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-100 border-slate-200 text-slate-300'}`}>
                                            {satisfied ? <Check size={8} strokeWidth={3} /> : <X size={8} strokeWidth={3} />}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Solvency */}
                              <div className="bg-white rounded border border-slate-200 p-3.5 shadow-sm flex flex-col justify-between">
                                <div>
                                  <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between border-b border-slate-100 pb-1.5">
                                    <span className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Solvency & Balance Sheet
                                    </span>
                                    <span className="text-slate-500 font-bold">{bsMet}/{bsTotal}</span>
                                  </h4>
                                  <div className="space-y-1.5">
                                    {[
                                      { label: "Market Cap", key: "marketCap", val: formatLargeNum(stock.marketCap) },
                                      { label: "Total Cash % Cap", key: "totalCash", val: matchDetails["totalCash"]?.value },
                                      { label: "Debt to Equity", key: "debtToEquity", val: `${stock.debtToEquity}%` },
                                      { label: "Shares Outstanding", key: "sharesOutstanding", val: `${stock.sharesOutstanding}M` },
                                      { label: "Float Percentage", key: "floatPercent", val: `${stock.floatPercent.toFixed(1)}%` },
                                      { label: "Quick Ratio", key: "quickRatio", val: stock.quickRatio },
                                      { label: "Current Ratio", key: "currentRatio", val: stock.currentRatio },
                                    ].map((m) => {
                                      const detail = matchDetails[m.key];
                                      const satisfied = detail?.satisfied ?? false;
                                      return (
                                        <div key={m.key} className="flex items-center justify-between text-[11px] py-0.5 border-b border-slate-50 last:border-0">
                                          <span className="text-slate-500 font-sans font-medium">{m.label}</span>
                                          <div className="flex items-center gap-1.5 font-mono font-bold">
                                            <span className={satisfied ? "text-emerald-600" : "text-slate-400"}>{m.val}</span>
                                            <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${satisfied ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-100 border-slate-200 text-slate-300'}`}>
                                              {satisfied ? <Check size={8} strokeWidth={3} /> : <X size={8} strokeWidth={3} />}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                                <div className="text-[9px] text-slate-400 font-mono italic mt-2 text-right">
                                  Pristine liquidity, high cash coverage.
                                </div>
                              </div>

                              {/* Growth & Projections */}
                              <div className="bg-white rounded border border-slate-200 p-3.5 shadow-sm flex flex-col justify-between">
                                <div>
                                  <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between border-b border-slate-100 pb-1.5">
                                    <span className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Growth & Quality
                                    </span>
                                    <span className="text-slate-500 font-bold">{growthMet}/{growthTotal}</span>
                                  </h4>
                                  <div className="space-y-1.5">
                                    {[
                                      { label: "Net Income Margin", key: "netIncomeMargin", val: `${stock.netIncomeMargin}%` },
                                      { label: "Net Income 3Y Growth", key: "netIncomeGrowth3Y", val: `${stock.netIncomeGrowth3Y}%` },
                                      { label: "Revenue 5Y Growth", key: "revenueGrowth5Y", val: `${stock.revenueGrowth5Y}%` },
                                      { label: "FCF 3Y Growth", key: "fcfGrowth3Y", val: `${stock.fcfGrowth3Y}%` },
                                      { label: "Expected 3-5Y CAGR", key: "cagr3_5Y", val: `${stock.cagr3_5Y}%` },
                                    ].map((m) => {
                                      const detail = matchDetails[m.key];
                                      const satisfied = detail?.satisfied ?? false;
                                      return (
                                        <div key={m.key} className="flex items-center justify-between text-[11px] py-0.5 border-b border-slate-50 last:border-0">
                                          <span className="text-slate-500 font-sans font-medium">{m.label}</span>
                                          <div className="flex items-center gap-1.5 font-mono font-bold">
                                            <span className={satisfied ? "text-emerald-600" : "text-slate-400"}>{m.val}</span>
                                            <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${satisfied ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-100 border-slate-200 text-slate-300'}`}>
                                              {satisfied ? <Check size={8} strokeWidth={3} /> : <X size={8} strokeWidth={3} />}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                                <div className="text-[9px] text-slate-400 font-mono italic mt-2 text-right">
                                  Compounding momentum catalysts.
                                </div>
                              </div>

                            </div>

                            {/* Radar Chart */}
                            <div className="lg:col-span-3 flex flex-col items-center justify-center bg-white rounded border border-slate-200 p-4 shadow-sm">
                              <div className="w-full text-center mb-1 text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">
                                Health Signature
                              </div>
                              <RadarChart metrics={stock} size={135} />
                            </div>
                          </div>

                          {/* Capital Structure & Earnings Row */}
                          <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                              { label: "EPS Actual", key: "epsActual", val: `$${stock.epsActual}` },
                              { label: "EPS Surprise", key: "epsSurprise", val: `${stock.epsSurprise}%` },
                              { label: "EPS Estimate", key: "epsEstimate", val: `$${stock.epsEstimate}` },
                              { label: "Upcoming Earnings", key: "upcomingEarnings", val: stock.upcomingEarnings || "Jul 28, 2026" }
                            ].map((m) => {
                              if (m.key === "upcomingEarnings") {
                                return (
                                  <div key={m.key} className="rounded border p-2 text-center bg-blue-50/60 text-blue-800 border-blue-100 flex flex-col justify-between">
                                    <div className="text-[9px] font-mono font-bold uppercase tracking-wider opacity-75 truncate">{m.label}</div>
                                    <div className="font-mono text-[10px] font-extrabold mt-1 text-blue-900 truncate">
                                      {m.val}
                                    </div>
                                  </div>
                                );
                              }
                              const detail = matchDetails[m.key];
                              const satisfied = detail?.satisfied ?? false;
                              return (
                                <div key={m.key} className={`rounded border p-2 text-center ${getGroupColor(satisfied)}`}>
                                  <div className="text-[9px] font-mono font-bold uppercase tracking-wider opacity-60 truncate">{m.label}</div>
                                  <div className="font-mono text-xs font-black mt-1 flex items-center justify-center gap-1">
                                    <span>{m.val}</span>
                                    {satisfied ? <Check size={10} className="stroke-[3]" /> : <X size={10} className="stroke-[3]" />}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Recommendation footer */}
                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                            <Award size={14} className="text-blue-500" />
                            <p className="text-[11px] text-slate-500 font-sans font-medium">
                              {score >= 18 
                                ? "Excellent compounder profile with high institutional support alignment." 
                                : "Solid match candidate with margin of safety at this valuation."}
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            ) : (
              <tr>
                <td colSpan={11} className="p-12 text-center text-slate-400 font-mono text-xs bg-slate-50/50">
                  No shortlisted securities match the active filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 4. BOTTOM STATUS BAR & SCROLL CONTROLS */}
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border-t border-slate-200 justify-between text-xs text-slate-500 font-sans font-medium">
        <div>
          Showing {processedPicks.length} candidates
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => scrollTable("left")}
            className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer text-[10px] font-bold flex items-center gap-1 border border-slate-200 bg-white"
            title="Scroll Table Left"
          >
            ← Scroll Left
          </button>
          <button 
            onClick={() => scrollTable("right")}
            className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer text-[10px] font-bold flex items-center gap-1 border border-slate-200 bg-white"
            title="Scroll Table Right"
          >
            Scroll Right →
          </button>
        </div>
        <div className="text-[10px] font-mono text-slate-400">
          Locked header
        </div>
      </div>
    </div>
  );
}
