export interface StockMetrics {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  
  // Technicals (4)
  perf1Y: number;        // e.g. -32 (down 32%)
  changePercent: number; // e.g. -5.2 (down 5.2% today)
  rsi: number;           // e.g. 22 (RSI 14)
  price52WHigh: number;
  price52WLow: number;

  // Valuation (3)
  peTTM: number;
  pegTTM: number;
  pegFWD: number;
  priceToCashFlow: number;

  // Balance Sheet (5)
  marketCap: number;       // in USD
  totalCash: number;       // in USD
  debtToEquity: number;    // e.g. 45 (45%)
  quickRatio: number;      // e.g. 1.8
  currentRatio: number;    // e.g. 2.1

  // Growth (4)
  netIncomeMargin: number; // e.g. 24 (24%)
  netIncomeGrowth3Y: number; // e.g. 25 (25%)
  revenueGrowth5Y: number;   // e.g. 28 (28%)
  fcfGrowth3Y: number;       // e.g. 22 (22%)

  // Share Structure (2)
  sharesOutstanding: number; // in Millions, e.g. 45
  floatPercent: number;      // e.g. 58 (58%)

  // Earnings (3)
  epsActual: number;
  epsSurprise: number;       // e.g. 4.2 (4.2% surprise)
  epsEstimate: number;
  upcomingEarnings: string;

  // New Institutional Projections & Styling (4)
  cagr3_5Y: number;          // Expected 3-5 Year CAGR, e.g. 24.5
  probabilityScore: number;  // 10x/100x Probability Score, e.g. 82 (out of 100)
  styleRanking: string;      // e.g. "Triple-Threat Elite"
  styleScore: number;        // e.g. 85 (compatibility score out of 100)
  entryZone: string;         // e.g. "$54.00 - $60.00 (Accumulate)"
  entryZoneHigh: number;     // upper threshold of entry zone, e.g. 60.00
}

export interface ScreeningCriteria {
  perf1YMin: number;
  perf1YMax: number;
  changePercentMin: number;
  changePercentMax: number;
  rsiMax: number;             // e.g. 25
  peTTMMax: number;           // e.g. 25
  pegTTMMax: number;          // e.g. 1.0
  pegFWDLessThanTTM: boolean;
  marketCapMin: number;       // e.g. 2,000,000,000 (2B)
  marketCapMax: number;       // e.g. 400,000,000,000 (400B)
  totalCashPercentMin: number; // e.g. 30 (30% of Market Cap)
  debtToEquityMax: number;    // e.g. 90 (90%)
  quickRatioMin: number;      // e.g. 1.5
  currentRatioMin: number;    // e.g. 1.5
  netIncomeMarginMin: number; // e.g. 20 (20%)
  netIncome3YMin: number;     // e.g. 20 (20%)
  revenue5YMin: number;       // e.g. 20 (20%)
  fcf3YMin: number;           // e.g. 20 (20%)
  sharesOutstandingMax: number; // e.g. 60 (60M)
  floatPercentMin: number;    // e.g. 50
  floatPercentMax: number;    // e.g. 70
  epsActualPositive: boolean;
  epsSurprisePositive: boolean;
  epsEstimatePositive: boolean;

  // New Institutional Projections Criteria (4)
  cagr3_5YMin: number;        // e.g. 20 (20%)
  probabilityScoreMin: number; // e.g. 60 (60)
  styleScoreMin: number;      // e.g. 75 (75)
  priceInEntryZone: boolean;  // e.g. true (price <= entryZoneHigh)
}

export interface StockMatchResult {
  stock: StockMetrics;
  score: number;             // number of satisfied criteria (out of 22)
  satisfiedCriteria: string[]; // list of keys that were satisfied
  matchDetails: Record<string, { value: any; satisfied: boolean; target: string }>;
}
