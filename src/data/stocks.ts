import { StockMetrics } from "../types";

export const SEEDED_STOCKS: StockMetrics[] = [
  {
    ticker: "PYPL",
    name: "PayPal Holdings, Inc.",
    sector: "Financial Technology",
    price: 61.80,
    perf1Y: -34.2,
    changePercent: 1.2,
    rsi: 34.5,
    price52WHigh: 70.66,
    price52WLow: 55.77,
    peTTM: 15.4,
    pegTTM: 0.85,
    pegFWD: 0.72,
    priceToCashFlow: 8.2,
    marketCap: 62400000000, // 62.4B
    totalCash: 15400000000, // 15.4B (24.6% of MC)
    debtToEquity: 72.4,
    quickRatio: 1.85,
    currentRatio: 1.85,
    netIncomeMargin: 14.8,
    netIncomeGrowth3Y: 11.5,
    revenueGrowth5Y: 10.8,
    fcfGrowth3Y: 12.4,
    sharesOutstanding: 1010.0, // 1.01B
    floatPercent: 98.5,
    epsActual: 4.15,
    epsSurprise: 8.4,
    epsEstimate: 3.85,
    upcomingEarnings: "Jul 29, 2026, 8:00 AM EST",
    cagr3_5Y: 21.5,
    probabilityScore: 78,
    styleRanking: "Value Compounder (Buffett + Lynch Style)",
    styleScore: 88,
    entryZone: "$55.00 - $62.00 (Strong Accumulate)",
    entryZoneHigh: 62.00,
  },
  {
    ticker: "CROX",
    name: "Crocs, Inc.",
    sector: "Consumer Discretionary",
    price: 124.55,
    perf1Y: -31.5,
    changePercent: -1.0,
    rsi: 28.2,
    price52WHigh: 165.30,
    price52WLow: 85.30,
    peTTM: 9.2,
    pegTTM: 0.54,
    pegFWD: 0.48,
    priceToCashFlow: 7.1,
    marketCap: 7460000000, // 7.46B
    totalCash: 1450000000, // 1.45B
    debtToEquity: 84.5,
    quickRatio: 1.55,
    currentRatio: 1.95,
    netIncomeMargin: 18.5,
    netIncomeGrowth3Y: 14.2,
    revenueGrowth5Y: 22.4,
    fcfGrowth3Y: 16.5,
    sharesOutstanding: 59.8,
    floatPercent: 95.2,
    epsActual: 12.15,
    epsSurprise: 6.2,
    epsEstimate: 11.40,
    upcomingEarnings: "Jul 23, 2026, 7:30 AM EST",
    cagr3_5Y: 24.8,
    probabilityScore: 72,
    styleRanking: "Sovereign GARP (Peter Lynch Style)",
    styleScore: 85,
    entryZone: "$85.00 - $95.00 (Accumulation Zone)",
    entryZoneHigh: 135.00,
  },
  {
    ticker: "PDD",
    name: "PDD Holdings Inc.",
    sector: "E-Commerce",
    price: 83.56,
    perf1Y: -15.4,
    changePercent: -2.5,
    rsi: 32.4,
    price52WHigh: 152.80,
    price52WLow: 88.50,
    peTTM: 12.5,
    pegTTM: 0.45,
    pegFWD: 0.38,
    priceToCashFlow: 8.5,
    marketCap: 156000000000, // 156B
    totalCash: 38500000000, // 38.5B
    debtToEquity: 12.5,
    quickRatio: 2.10,
    currentRatio: 2.10,
    netIncomeMargin: 25.2,
    netIncomeGrowth3Y: 52.4,
    revenueGrowth5Y: 48.2,
    fcfGrowth3Y: 46.5,
    sharesOutstanding: 1330.0, // 1.33B
    floatPercent: 72.4,
    epsActual: 9.15,
    epsSurprise: 12.4,
    epsEstimate: 8.15,
    upcomingEarnings: "Aug 26, 2026, 7:30 AM EST",
    cagr3_5Y: 32.4,
    probabilityScore: 96,
    styleRanking: "High-Growth GARP (Peter Lynch Style)",
    styleScore: 96,
    entryZone: "$75.00 - $90.00 (Buy Support)",
    entryZoneHigh: 90.00,
  },
  {
    ticker: "QCOM",
    name: "Qualcomm Incorporated",
    sector: "Semiconductors",
    price: 165.20,
    perf1Y: -5.8,
    changePercent: 0.8,
    rsi: 35.2,
    price52WHigh: 230.60,
    price52WLow: 110.20,
    peTTM: 18.2,
    pegTTM: 0.92,
    pegFWD: 0.81,
    priceToCashFlow: 12.4,
    marketCap: 184200000000, // 184.2B
    totalCash: 13500000000, // 13.5B
    debtToEquity: 58.2,
    quickRatio: 1.85,
    currentRatio: 2.25,
    netIncomeMargin: 21.5,
    netIncomeGrowth3Y: 12.8,
    revenueGrowth5Y: 11.4,
    fcfGrowth3Y: 13.5,
    sharesOutstanding: 1110.0, // 1.11B
    floatPercent: 99.2,
    epsActual: 9.10,
    epsSurprise: 4.5,
    epsEstimate: 8.70,
    upcomingEarnings: "Jul 31, 2026, 4:15 PM EST",
    cagr3_5Y: 16.8,
    probabilityScore: 89,
    styleRanking: "Value Semiconductor (Buffett + Lynch Style)",
    styleScore: 89,
    entryZone: "$145.00 - $168.00 (Accumulation Zone)",
    entryZoneHigh: 168.00,
  },
  {
    ticker: "LULU",
    name: "Lululemon Athletica Inc.",
    sector: "Consumer Discretionary",
    price: 285.40,
    perf1Y: -32.4,
    changePercent: -1.5,
    rsi: 29.8,
    price52WHigh: 515.30,
    price52WLow: 250.20,
    peTTM: 22.4,
    pegTTM: 0.95,
    pegFWD: 0.85,
    priceToCashFlow: 14.8,
    marketCap: 34800000000, // 34.8B
    totalCash: 1750000000, // 1.75B
    debtToEquity: 0.2,
    quickRatio: 2.10,
    currentRatio: 2.75,
    netIncomeMargin: 15.8,
    netIncomeGrowth3Y: 22.4,
    revenueGrowth5Y: 21.2,
    fcfGrowth3Y: 18.5,
    sharesOutstanding: 121.5,
    floatPercent: 98.1,
    epsActual: 12.75,
    epsSurprise: 3.8,
    epsEstimate: 12.30,
    upcomingEarnings: "Aug 31, 2026, 4:05 PM EST",
    cagr3_5Y: 18.2,
    probabilityScore: 86,
    styleRanking: "High-Quality Consumer Compounder (Lynch)",
    styleScore: 90,
    entryZone: "$260.00 - $295.00 (Buy Range)",
    entryZoneHigh: 295.00,
  },
  {
    ticker: "BABA",
    name: "Alibaba Group Holding Ltd",
    sector: "E-Commerce",
    price: 98.14,
    perf1Y: -35.8,
    changePercent: 1.5,
    rsi: 20.4,
    price52WHigh: 115.00,
    price52WLow: 68.50,
    peTTM: 11.2,
    pegTTM: 0.78,
    pegFWD: 0.65,
    priceToCashFlow: 5.4,
    marketCap: 185000000000, // 185B
    totalCash: 62000000000,  // 62B
    debtToEquity: 18.2,
    quickRatio: 1.95,
    currentRatio: 2.10,
    netIncomeMargin: 11.2,
    netIncomeGrowth3Y: -12.5,
    revenueGrowth5Y: 12.1,
    fcfGrowth3Y: -8.4,
    sharesOutstanding: 2340.0, // 2.34B ADRs
    floatPercent: 95.5,
    epsActual: 7.20,
    epsSurprise: 3.8,
    epsEstimate: 6.90,
    upcomingEarnings: "Aug 13, 2026, 7:00 AM EST",
    cagr3_5Y: 18.5,
    probabilityScore: 65,
    styleRanking: "Deep Value Cash Flow (Buffett Style)",
    styleScore: 80,
    entryZone: "$68.00 - $75.00 (Support Rebound)",
    entryZoneHigh: 102.00,
  },
  {
    ticker: "ENPH",
    name: "Enphase Energy, Inc.",
    sector: "Clean Technology",
    price: 42.99,
    perf1Y: -48.6,
    changePercent: -3.5,
    rsi: 19.5,
    price52WHigh: 115.00,
    price52WLow: 41.20,
    peTTM: 22.4,
    pegTTM: 0.92,
    pegFWD: 0.81,
    priceToCashFlow: 12.4,
    marketCap: 15800000000, // 15.8B
    totalCash: 1650000000,  // 1.65B
    debtToEquity: 145.2,
    quickRatio: 2.10,
    currentRatio: 2.45,
    netIncomeMargin: 11.5,
    netIncomeGrowth3Y: -35.04,
    revenueGrowth5Y: 8.5,
    fcfGrowth3Y: -47.01,
    sharesOutstanding: 135.5, // 135.5M
    floatPercent: 95.4,
    epsActual: 3.80,
    epsSurprise: 4.5,
    epsEstimate: 3.50,
    upcomingEarnings: "Jul 28, 2026, 4:05 PM EST",
    cagr3_5Y: 32.5,
    probabilityScore: 85,
    styleRanking: "Growth Compounder (Peter Lynch Style)",
    styleScore: 92,
    entryZone: "$40.00 - $48.00 (Buy Support)",
    entryZoneHigh: 48.00,
  },
  {
    ticker: "ALB",
    name: "Albemarle Corporation",
    sector: "Specialty Chemicals",
    price: 129.02,
    perf1Y: -55.2,
    changePercent: -3.6,
    rsi: 18.2,
    price52WHigh: 265.00,
    price52WLow: 108.50,
    peTTM: 10.5,
    pegTTM: 0.45,
    pegFWD: 0.38,
    priceToCashFlow: 6.8,
    marketCap: 15100000000, // 15.1B
    totalCash: 1850000000,  // 1.85B
    debtToEquity: 62.5,
    quickRatio: 1.70,
    currentRatio: 2.20,
    netIncomeMargin: 1.8,
    netIncomeGrowth3Y: -48.5,
    revenueGrowth5Y: 14.8,
    fcfGrowth3Y: -65.2,
    sharesOutstanding: 117.5, // 117.5M
    floatPercent: 98.6,
    epsActual: 15.20,
    epsSurprise: 5.1,
    epsEstimate: 14.30,
    upcomingEarnings: "Aug 05, 2026, 4:30 PM EST",
    cagr3_5Y: 28.6,
    probabilityScore: 80,
    styleRanking: "Value Cyclical (Buffett + Lynch Style)",
    styleScore: 82,
    entryZone: "$105.00 - $118.00 (Deep Value Zone)",
    entryZoneHigh: 135.00,
  },
  {
    ticker: "SWKS",
    name: "Skyworks Solutions, Inc.",
    sector: "Semiconductors",
    price: 59.76,
    perf1Y: -32.4,
    changePercent: -3.5,
    rsi: 24.2,
    price52WHigh: 126.00,
    price52WLow: 55.20,
    peTTM: 12.1,
    pegTTM: 0.88,
    pegFWD: 0.74,
    priceToCashFlow: 8.5,
    marketCap: 9600000000, // 9.6B
    totalCash: 1150000000,  // 1.15B
    debtToEquity: 34.1,
    quickRatio: 2.15,
    currentRatio: 2.95,
    netIncomeMargin: 18.2,
    netIncomeGrowth3Y: -14.5,
    revenueGrowth5Y: 4.2,
    fcfGrowth3Y: -12.2,
    sharesOutstanding: 160.5, // 160.5M
    floatPercent: 98.2,
    epsActual: 7.85,
    epsSurprise: 2.4,
    epsEstimate: 7.50,
    upcomingEarnings: "Jul 30, 2026, 4:15 PM EST",
    cagr3_5Y: 16.8,
    probabilityScore: 58,
    styleRanking: "Value Semiconductor (Buffett + Lynch Style)",
    styleScore: 78,
    entryZone: "$55.00 - $65.00 (Support Base)",
    entryZoneHigh: 65.00,
  },
  {
    ticker: "MP",
    name: "MP Materials Corp.",
    sector: "Industrial Materials",
    price: 50.49,
    perf1Y: -38.4,
    changePercent: -4.8,
    rsi: 22.5,
    price52WHigh: 65.00,
    price52WLow: 14.80,
    peTTM: 21.5,
    pegTTM: 0.95,
    pegFWD: 0.82,
    priceToCashFlow: 14.2,
    marketCap: 8240000000,  // 8.24B
    totalCash: 1100000000,  // 1.1B
    debtToEquity: 51.2,
    quickRatio: 3.10,
    currentRatio: 3.40,
    netIncomeMargin: 2.1,
    netIncomeGrowth3Y: -62.4,
    revenueGrowth5Y: 11.5,
    fcfGrowth3Y: -84.5,
    sharesOutstanding: 163.4, // 163.4M
    floatPercent: 78.5,
    epsActual: 0.85,
    epsSurprise: 15.3,
    epsEstimate: 0.72,
    upcomingEarnings: "Aug 06, 2026, 4:30 PM EST",
    cagr3_5Y: 38.4,
    probabilityScore: 88,
    styleRanking: "High-Moat Value (Warren Buffett Style)",
    styleScore: 84,
    entryZone: "$14.00 - $17.50 (Oversold Range)",
    entryZoneHigh: 55.00,
  },
  {
    ticker: "SEDG",
    name: "SolarEdge Technologies, Inc.",
    sector: "Clean Energy",
    price: 52.94,
    perf1Y: -72.5,
    changePercent: -7.0,
    rsi: 16.5,
    price52WHigh: 285.00,
    price52WLow: 48.50,
    peTTM: 13.5,
    pegTTM: 0.62,
    pegFWD: 0.45,
    priceToCashFlow: 9.1,
    marketCap: 3050000000,  // 3.05B
    totalCash: 950000000,   // 950M
    debtToEquity: 64.8,
    quickRatio: 1.85,
    currentRatio: 2.25,
    netIncomeMargin: -35.4,
    netIncomeGrowth3Y: -85.2,
    revenueGrowth5Y: 13.5,
    fcfGrowth3Y: -110.4,
    sharesOutstanding: 57.2, // 57.2M
    floatPercent: 98.1,
    epsActual: 5.20,
    epsSurprise: 11.4,
    epsEstimate: 4.80,
    upcomingEarnings: "Aug 04, 2026, 4:15 PM EST",
    cagr3_5Y: 30.5,
    probabilityScore: 82,
    styleRanking: "Value Turnaround (Peter Lynch Style)",
    styleScore: 76,
    entryZone: "$48.00 - $55.00 (Technical Capitulation)",
    entryZoneHigh: 55.00,
  },
  {
    ticker: "EPAM",
    name: "EPAM Systems, Inc.",
    sector: "Software Consulting",
    price: 89.55,
    perf1Y: -36.5,
    changePercent: 3.1,
    rsi: 23.8,
    price52WHigh: 310.00,
    price52WLow: 85.00,
    peTTM: 20.4,
    pegTTM: 0.94,
    pegFWD: 0.85,
    priceToCashFlow: 14.8,
    marketCap: 5160000000, // 5.16B
    totalCash: 1850000000,  // 1.85B
    debtToEquity: 14.5,
    quickRatio: 2.65,
    currentRatio: 2.65,
    netIncomeMargin: 10.2,
    netIncomeGrowth3Y: -8.5,
    revenueGrowth5Y: 14.5,
    fcfGrowth3Y: -5.2,
    sharesOutstanding: 57.8, // 57.8M
    floatPercent: 98.4,
    epsActual: 8.95,
    epsSurprise: 3.2,
    epsEstimate: 8.60,
    upcomingEarnings: "Aug 06, 2026, 8:00 AM EST",
    cagr3_5Y: 22.1,
    probabilityScore: 70,
    styleRanking: "High-Quality Tech Compounder (Lynch Style)",
    styleScore: 86,
    entryZone: "$85.00 - $95.00 (Buy Range)",
    entryZoneHigh: 95.00,
  },
  {
    ticker: "ALGN",
    name: "Align Technology, Inc.",
    sector: "Medical Devices",
    price: 185.22,
    perf1Y: -35.2,
    changePercent: -1.7,
    rsi: 23.4,
    price52WHigh: 360.00,
    price52WLow: 175.00,
    peTTM: 21.8,
    pegTTM: 0.85,
    pegFWD: 0.72,
    priceToCashFlow: 14.5,
    marketCap: 13800000000, // 13.8B
    totalCash: 1150000000,  // 1.15B
    debtToEquity: 12.4,
    quickRatio: 1.85,
    currentRatio: 2.10,
    netIncomeMargin: 12.1,
    netIncomeGrowth3Y: -15.2,
    revenueGrowth5Y: 8.4,
    fcfGrowth3Y: -11.4,
    sharesOutstanding: 74.8, // 74.8M
    floatPercent: 98.3,
    epsActual: 10.30,
    epsSurprise: 4.8,
    epsEstimate: 9.85,
    upcomingEarnings: "Jul 22, 2026, 4:10 PM EST",
    cagr3_5Y: 23.5,
    probabilityScore: 82,
    styleRanking: "Value Medical Compounder (Buffett + Lynch)",
    styleScore: 88,
    entryZone: "$175.00 - $190.00 (Oversold Accumulate)",
    entryZoneHigh: 190.00,
  },
  {
    ticker: "SNDL",
    name: "SNDL Inc.",
    sector: "Consumer Goods",
    price: 1.30,
    perf1Y: -15.4,
    changePercent: 0.0,
    rsi: 41.5,
    price52WHigh: 2.90,
    price52WLow: 1.15,
    peTTM: 35.4,
    pegTTM: 1.45,
    pegFWD: 1.25,
    priceToCashFlow: 22.4,
    marketCap: 540000000,
    totalCash: 180000000,
    debtToEquity: 12.5,
    quickRatio: 2.40,
    currentRatio: 2.80,
    netIncomeMargin: 8.4,
    netIncomeGrowth3Y: 12.1,
    revenueGrowth5Y: 15.4,
    fcfGrowth3Y: 11.2,
    sharesOutstanding: 260.4,
    floatPercent: 82.5,
    epsActual: -0.12,
    epsSurprise: -5.4,
    epsEstimate: -0.05,
    upcomingEarnings: "Aug 14, 2026, 8:30 AM EST",
    cagr3_5Y: 12.4,
    probabilityScore: 35,
    styleRanking: "Speculative Microcap (No Match)",
    styleScore: 45,
    entryZone: "$1.20 - $1.80 (Pullback zone)",
    entryZoneHigh: 1.80,
  },
  {
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    sector: "Semiconductors",
    price: 122.50,
    perf1Y: 184.5,
    changePercent: 0.7,
    rsi: 58.2,
    price52WHigh: 140.76,
    price52WLow: 45.30,
    peTTM: 68.4,
    pegTTM: 1.22,
    pegFWD: 1.10,
    priceToCashFlow: 48.5,
    marketCap: 3010000000000, // 3.01 Trillion
    totalCash: 26000000000,  // 26B
    debtToEquity: 22.4,
    quickRatio: 3.10,
    currentRatio: 3.50,
    netIncomeMargin: 48.8,
    netIncomeGrowth3Y: 84.5,
    revenueGrowth5Y: 52.4,
    fcfGrowth3Y: 78.2,
    sharesOutstanding: 24600.0, // 24.6B
    floatPercent: 88.5,
    epsActual: 1.80,
    epsSurprise: 12.4,
    epsEstimate: 1.62,
    upcomingEarnings: "Aug 19, 2026, 4:20 PM EST",
    cagr3_5Y: 48.5,
    probabilityScore: 98,
    styleRanking: "High-Growth GARP (Peter Lynch Style)",
    styleScore: 90,
    entryZone: "$100.00 - $115.00 (Overvalued Zone)",
    entryZoneHigh: 115.00,
  }
];

export const DEFAULT_CRITERIA = {
  perf1YMin: -75,
  perf1YMax: 100,
  changePercentMin: -75,
  changePercentMax: 100,
  rsiMax: 39,
  peTTMMax: 27,
  pegTTMMax: 1.0,
  pegFWDLessThanTTM: true,
  marketCapMin: 0, // 0B
  marketCapMax: 6000000000000, // 6000B (6 Trillion)
  totalCashPercentMin: 5, // 5% of MC
  debtToEquityMax: 90,
  quickRatioMin: 1.5,
  currentRatioMin: 1.5,
  netIncomeMarginMin: 10,
  netIncome3YMin: 10,
  revenue5YMin: 10,
  fcf3YMin: 10,
  sharesOutstandingMax: 250, // Up to 250M
  floatPercentMin: 0,
  floatPercentMax: 100,
  epsActualPositive: true,
  epsSurprisePositive: true,
  epsEstimatePositive: true,
  cagr3_5YMin: 10,
  probabilityScoreMin: 0,
  styleScoreMin: 0,
  priceInEntryZone: true,
};

export function scoreStock(stock: StockMetrics, criteria = DEFAULT_CRITERIA) {
  const satisfiedCriteria: string[] = [];
  const matchDetails: Record<string, { value: any; satisfied: boolean; target: string }> = {};

  // Helper to add and track
  const check = (key: string, value: any, satisfied: boolean, target: string) => {
    if (satisfied) satisfiedCriteria.push(key);
    matchDetails[key] = { value, satisfied, target };
  };

  // 1. 1Y Perf within range
  const perfOK = stock.perf1Y >= criteria.perf1YMin && stock.perf1Y <= criteria.perf1YMax;
  check("perf1Y", `${stock.perf1Y}%`, perfOK, `${criteria.perf1YMin}% to ${criteria.perf1YMax}%`);

  // 2. Change % within range
  const changeOK = stock.changePercent >= criteria.changePercentMin && stock.changePercent <= criteria.changePercentMax;
  check("changePercent", `${stock.changePercent}%`, changeOK, `${criteria.changePercentMin}% to ${criteria.changePercentMax}%`);

  // 3. RSI < 39
  check("rsi", stock.rsi, stock.rsi < criteria.rsiMax, `< ${criteria.rsiMax}`);

  // 4. 52W Range - Displayed but NOT an analysis criterion (not checked/scored)
  const rangePct = Math.round(((stock.price - stock.price52WLow) / (stock.price52WHigh - stock.price52WLow)) * 100);
  matchDetails["price52WRange"] = { value: `${rangePct}% from low`, satisfied: true, target: "Show Range" };

  // 5. Price / Cash Flow <= ABS(FCF 3Y Growth) where FCF 3Y Growth is positive
  const pcfSatisfied = stock.fcfGrowth3Y > 0 && stock.priceToCashFlow <= Math.abs(stock.fcfGrowth3Y);
  check("priceToCashFlow", stock.priceToCashFlow, pcfSatisfied, `<= |FCF 3Y Growth (${stock.fcfGrowth3Y})|`);

  // 6. P/E TTM <= 27
  check("peTTM", stock.peTTM, stock.peTTM <= criteria.peTTMMax && stock.peTTM > 0, `<= ${criteria.peTTMMax}`);

  // 7. PEG TTM < 1.0
  check("pegTTM", stock.pegTTM, stock.pegTTM <= criteria.pegTTMMax && stock.pegTTM > 0, `<= ${criteria.pegTTMMax}`);

  // 8. PEG FWD < PEG TTM
  check("pegFWD", stock.pegFWD, criteria.pegFWDLessThanTTM ? stock.pegFWD < stock.pegTTM : true, `< PEG TTM (${stock.pegTTM})`);

  // 9. Market Cap <= 6000B
  const capInMin = stock.marketCap >= criteria.marketCapMin;
  const capInMax = criteria.marketCapMax ? stock.marketCap <= criteria.marketCapMax : true;
  check("marketCap", stock.marketCap, capInMin && capInMax, `${(criteria.marketCapMin / 1e9).toFixed(1)}B-${criteria.marketCapMax ? (criteria.marketCapMax / 1e9).toFixed(0) : "6000"}B`);

  // 10. Total Cash >= 5% of Market Cap
  const cashPct = (stock.totalCash / stock.marketCap) * 100;
  check("totalCash", `${cashPct.toFixed(1)}% of MC`, cashPct >= criteria.totalCashPercentMin, `>= ${criteria.totalCashPercentMin}%`);

  // 11. Debt to Equity < 90%
  check("debtToEquity", stock.debtToEquity, stock.debtToEquity < criteria.debtToEquityMax, `< ${criteria.debtToEquityMax}%`);

  // 12. Quick Ratio >= 1.5
  check("quickRatio", stock.quickRatio, stock.quickRatio >= criteria.quickRatioMin, `>= ${criteria.quickRatioMin}`);

  // 13. Current Ratio >= 1.5
  check("currentRatio", stock.currentRatio, stock.currentRatio >= criteria.currentRatioMin, `>= ${criteria.currentRatioMin}`);

  // 14. Net Income Margin >= 10%
  check("netIncomeMargin", stock.netIncomeMargin, stock.netIncomeMargin >= criteria.netIncomeMarginMin, `>= ${criteria.netIncomeMarginMin}%`);

  // 15. Net Income 3Y >= 10%
  check("netIncomeGrowth3Y", stock.netIncomeGrowth3Y, stock.netIncomeGrowth3Y >= criteria.netIncome3YMin, `>= ${criteria.netIncome3YMin}%`);

  // 16. Revenue 5Y >= 10%
  check("revenueGrowth5Y", stock.revenueGrowth5Y, stock.revenueGrowth5Y >= criteria.revenue5YMin, `>= ${criteria.revenue5YMin}%`);

  // 17. FCF 3Y >= 10%
  check("fcfGrowth3Y", stock.fcfGrowth3Y, stock.fcfGrowth3Y >= criteria.fcf3YMin, `>= ${criteria.fcf3YMin}%`);

  // 18. Shares Outstanding < 250M
  check("sharesOutstanding", `${stock.sharesOutstanding.toFixed(1)}M`, stock.sharesOutstanding <= criteria.sharesOutstandingMax, `<= ${criteria.sharesOutstandingMax}M`);

  // 19. Float % = 0-100%
  check("floatPercent", `${stock.floatPercent.toFixed(1)}%`, stock.floatPercent >= criteria.floatPercentMin && stock.floatPercent <= criteria.floatPercentMax, `${criteria.floatPercentMin}-${criteria.floatPercentMax}%`);

  // 20. EPS Actual = positive
  check("epsActual", stock.epsActual, criteria.epsActualPositive ? stock.epsActual > 0 : true, criteria.epsActualPositive ? "> 0" : "Omit Check");

  // 21. EPS Surprise = positive
  check("epsSurprise", stock.epsSurprise, criteria.epsSurprisePositive ? stock.epsSurprise > 0 : true, criteria.epsSurprisePositive ? "> 0%" : "Omit Check");

  // 22. EPS Estimate = positive
  check("epsEstimate", stock.epsEstimate, criteria.epsEstimatePositive ? stock.epsEstimate > 0 : true, criteria.epsEstimatePositive ? "> 0" : "Omit Check");

  // 23. Expected 3-5 Year CAGR >= 10%
  check("cagr3_5Y", stock.cagr3_5Y, stock.cagr3_5Y >= criteria.cagr3_5YMin, `>= ${criteria.cagr3_5YMin}%`);

  // Display-only metrics (Not counted in compliance score, per User request)
  matchDetails["probabilityScore"] = { value: `${stock.probabilityScore}/100`, satisfied: true, target: "Show Score" };
  matchDetails["styleScore"] = { value: `${stock.styleScore}/100 (${stock.styleRanking})`, satisfied: true, target: "Show Rank" };
  matchDetails["priceInEntryZone"] = { value: stock.entryZone, satisfied: true, target: "Show Zone" };

  const score = satisfiedCriteria.length;

  return {
    stock,
    score,
    satisfiedCriteria,
    matchDetails,
  };
}
