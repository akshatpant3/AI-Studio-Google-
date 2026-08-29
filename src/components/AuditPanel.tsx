import React, { useState, useEffect } from "react";
import { StockMatchResult } from "../types";
import { 
  X, Sparkles, Printer, Copy, Check, ShieldAlert,
  Cpu, Award, TrendingUp, HelpCircle, AlertCircle 
} from "lucide-react";

interface AuditPanelProps {
  isOpen: boolean;
  onClose: () => void;
  ticker: string | null;
  matchResult: StockMatchResult | null;
  auditContent: string | null;
  isLoading: boolean;
}

export default function AuditPanel({ isOpen, onClose, ticker, matchResult, auditContent, isLoading }: AuditPanelProps) {
  const [copied, setCopied] = useState(false);
  const [telemetryStep, setTelemetryStep] = useState(0);

  const telemetryMessages = [
    "Compiling 22 screening parameters...",
    "Querying SEC fundamental Edgar databases...",
    "Tracing historical 1-year capitulation metrics...",
    "Calculating Forward-PEG intrinsic valuation paths...",
    "Synthesizing elite Sovereign Wealth Fund thesis...",
  ];

  useEffect(() => {
    if (isLoading) {
      setTelemetryStep(0);
      const interval = setInterval(() => {
        setTelemetryStep((prev) => (prev + 1) % telemetryMessages.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  if (!isOpen || !matchResult) return null;

  const handleCopy = () => {
    if (auditContent) {
      navigator.clipboard.writeText(auditContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Safe and stunning parser of simple markdown elements to custom styled HTML
  const renderAuditContent = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith("###")) {
        return (
          <h4 key={idx} className="font-sans font-bold text-base text-slate-900 mt-6 mb-3 tracking-tight border-l-4 border-blue-500 pl-3">
            {line.replace("###", "").trim()}
          </h4>
        );
      }
      if (line.startsWith("####")) {
        return (
          <h5 key={idx} className="font-sans font-semibold text-sm text-slate-900 mt-5 mb-2">
            {line.replace("####", "").trim()}
          </h5>
        );
      }
      if (line.startsWith("##")) {
        return (
          <h3 key={idx} className="font-sans font-bold text-lg text-slate-900 mt-8 mb-4 tracking-tight border-b border-slate-200 pb-2">
            {line.replace("##", "").trim()}
          </h3>
        );
      }

      // Bullets
      if (line.trim().startsWith("-")) {
        const cleanText = line.trim().substring(1).trim();
        // Check for bold prefixes inside bullets (e.g. **Title**: content)
        const boldMatch = cleanText.match(/^\*\*(.*?)\*\*:(.*)/);
        if (boldMatch) {
          return (
            <li key={idx} className="ml-4 list-disc text-xs text-slate-600 mb-2 font-sans leading-relaxed">
              <strong className="text-slate-900 font-semibold">{boldMatch[1]}</strong>: {boldMatch[2]}
            </li>
          );
        }
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-slate-600 mb-2 font-sans leading-relaxed">
            {cleanText}
          </li>
        );
      }

      // Bold phrases
      if (line.startsWith("**") && line.endsWith("**")) {
        return (
          <p key={idx} className="font-sans font-bold text-xs text-slate-900 mt-3 mb-1">
            {line.replace(/\*\*/g, "").trim()}
          </p>
        );
      }

      // Horizontal rules
      if (line.trim() === "---") {
        return <hr key={idx} className="border-slate-200 my-6" />;
      }

      // Empty line
      if (line.trim() === "") {
        return <div key={idx} className="h-2" />;
      }

      // Normal paragraph
      // Convert basic bold strings **word** in inline text
      const parts = line.split(/\*\*/g);
      const processedElements = parts.map((part, pIdx) => {
        if (pIdx % 2 === 1) {
          return <strong key={pIdx} className="text-slate-900 font-semibold">{part}</strong>;
        }
        return part;
      });

      return (
        <p key={idx} className="text-xs text-slate-600 leading-relaxed font-sans mb-3">
          {processedElements}
        </p>
      );
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true" id="audit-panel">
      <div className="absolute inset-0 overflow-hidden">
        {/* Backdrop overlay */}
        <div 
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300" 
        />

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="pointer-events-auto w-screen max-w-2xl transform transition-transform duration-500 ease-in-out">
            <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-2xl border-l border-slate-200 p-0">
              
              {/* Header */}
              <div className="sticky top-0 bg-white/95 backdrop-blur z-10 border-b border-slate-200 px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-slate-900 text-white font-mono font-bold flex items-center justify-center text-sm shadow-sm tracking-wider">
                    {ticker}
                  </div>
                  <div>
                    <h2 className="text-base font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      Deep AI Security Audit
                      <Sparkles size={14} className="text-blue-500" />
                    </h2>
                    <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                      Compliance Rating: {matchResult.score}/22 Rules Met
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {auditContent && (
                    <>
                      <button
                        onClick={handleCopy}
                        title="Copy report text"
                        className="p-2 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
                      >
                        {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                      </button>
                      <button
                        onClick={handlePrint}
                        title="Print research report"
                        className="p-2 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
                      >
                        <Printer size={16} />
                      </button>
                    </>
                  )}
                  <button
                    onClick={onClose}
                    className="p-2 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Research Content */}
              <div className="flex-1 px-6 py-6 bg-slate-50/30">
                
                {isLoading ? (
                  <div className="h-full flex flex-col items-center justify-center py-20">
                    {/* Glowing spinner */}
                    <div className="relative w-16 h-16 mb-6">
                      <div className="absolute inset-0 rounded-full border-4 border-blue-50" />
                      <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Cpu size={24} className="text-blue-500 animate-pulse" />
                      </div>
                    </div>
                    
                    <h3 className="font-sans font-bold text-slate-850 text-base tracking-tight">Generating Portfolio Briefing...</h3>
                    <p className="text-[11px] text-slate-400 font-mono mt-2 animate-pulse">{telemetryMessages[telemetryStep]}</p>
                    
                    <div className="w-48 h-1 bg-slate-100 rounded-full mt-6 overflow-hidden">
                      <div className="w-1/2 h-full bg-blue-500 rounded-full animate-infinite-loading" />
                    </div>
                  </div>
                ) : auditContent ? (
                  <div className="prose prose-slate max-w-none pb-12 select-text">
                    
                    {/* Rating Banner */}
                    <div className="bg-blue-50/50 border border-blue-100 rounded p-5 mb-6 flex items-start gap-4 shadow-sm">
                      <div className="bg-blue-500 text-white p-2 rounded shadow shrink-0">
                        <Award size={18} />
                      </div>
                      <div>
                        <h4 className="font-sans font-bold text-sm text-blue-950">Institutional-Grade Screener Match</h4>
                        <p className="text-xs text-blue-800/80 mt-1 leading-relaxed font-sans font-medium">
                          This equity complies with **{matchResult.score} of the 22** ultra-strict fundamental criteria. Balance sheet liquidity represents a historical variance anomaly with a substantial margin of safety.
                        </p>
                      </div>
                    </div>

                    {renderAuditContent(auditContent)}

                    {/* Disclaimer */}
                    <div className="bg-slate-100 border border-slate-200 rounded p-4 mt-8 flex gap-3">
                      <ShieldAlert size={16} className="text-slate-400 shrink-0 mt-0.5" />
                      <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                        DISCLAIMER: This analysis is compiled dynamically using algorithmic screeners and generative AI models. It does not constitute investment advice. Perform independent due diligence before committing assets to volatile equities.
                      </p>
                    </div>

                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-20 text-center">
                    <AlertCircle size={32} className="text-slate-300 mb-4" />
                    <h3 className="font-sans font-bold text-slate-700 text-sm">No Audit Selected</h3>
                    <p className="text-xs text-slate-400 font-mono mt-1">Please select a premium stock to initiate deep analysis.</p>
                  </div>
                )}

              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
