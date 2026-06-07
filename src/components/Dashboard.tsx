import React, { useState, useEffect } from "react";
import { 
  FuelPriceItem, 
  FuelType, 
  HistoricalPricePoint, 
  GeminiMarketAnalysis 
} from "../types";
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  FileText, 
  Sparkles, 
  Award, 
  Calendar, 
  RefreshCw, 
  Zap, 
  Info 
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";

interface DashboardProps {
  prices: {
    regulated: Record<string, number>;
    updatedDate: string;
    nextAdjustmentDate: string;
    currency: string;
  } | null;
  historical: HistoricalPricePoint[];
  onRefreshAll: () => void;
}

export default function Dashboard({ prices, historical, onRefreshAll }: DashboardProps) {
  const [geminiAnalysis, setGeminiAnalysis] = useState<GeminiMarketAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState("");

  const runAiAnalysis = async () => {
    setAnalyzing(true);
    setAiError("");
    try {
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPricesText: JSON.stringify(prices)
        })
      });
      if (!res.ok) throw new Error("Server returned non-ok status");
      const data = await res.json();
      setGeminiAnalysis(data);
    } catch (err: any) {
      setAiError("Unable to load latest market intelligence from Gemini API.");
    } finally {
      setAnalyzing(false);
    }
  };

  // Run automatically once prices are loaded
  useEffect(() => {
    if (prices && !geminiAnalysis && !analyzing) {
      runAiAnalysis();
    }
  }, [prices]);

  const formattingDate = (dStr: string) => {
    if (!dStr) return "";
    const parts = dStr.split("-");
    if (parts.length !== 3) return dStr;
    return `${parts[2]}.${parts[1]}.${parts[0]}`; // Slovenian format DD.MM.YYYY
  };

  return (
    <div className="space-y-12" id="dashboard-tab">
      
      {/* Dynamic Upper Controls */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-[#f0f0f0] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-neutral-400 font-mono">Live Slovenia Fuel Index</span>
          </div>
          <p className="text-3xl font-light tracking-tight text-neutral-900">
            Market Dashboard <span className="text-neutral-300">/</span> <span className="font-semibold text-neutral-900">Overview</span>
          </p>
        </div>
        <button
          id="btn-refresh-dashboard"
          onClick={onRefreshAll}
          className="inline-flex items-center justify-center gap-2 border border-neutral-300 hover:bg-neutral-50 text-neutral-800 font-mono text-xs px-4 py-2 transition-all cursor-pointer"
        >
          <RefreshCw className="h-3 w-3 text-neutral-400" />
          Refresh Markets
        </button>
      </div>

      {/* Primary Prices Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Petrol 95 Card */}
        <div className="border-l border-black pl-6 py-2" id="price-card-95">
          <p className="text-xs uppercase tracking-widest text-[#737373] mb-1 font-mono font-semibold">Bencin 95 (Petrol)</p>
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-mono tracking-tighter text-[#1a1a1a]">
              {prices ? prices.regulated.petrol_95.toFixed(3) : ".- --"}
            </span>
            <span className="text-lg text-neutral-400 font-mono">€/L</span>
          </div>
          <p className="text-[10px] mt-2 text-neutral-400 font-semibold uppercase font-mono">Capped off-hwy</p>
        </div>

        {/* Diesel Card */}
        <div className="border-l border-neutral-200 pl-6 py-2" id="price-card-diesel">
          <p className="text-xs uppercase tracking-widest text-[#737373] mb-1 font-mono font-semibold">Dizel (Diesel)</p>
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-mono tracking-tighter text-[#1a1a1a]">
              {prices ? prices.regulated.diesel.toFixed(3) : ".- --"}
            </span>
            <span className="text-lg text-neutral-400 font-mono">€/L</span>
          </div>
          <p className="text-[10px] mt-2 text-neutral-400 font-semibold uppercase font-mono">Capped off-hwy</p>
        </div>

        {/* Heating Oil Card */}
        <div className="border-l border-neutral-200 pl-6 py-2" id="price-card-ko">
          <p className="text-xs uppercase tracking-widest text-[#737373] mb-1 font-mono font-semibold">Kurilno olje (KO EL)</p>
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-mono tracking-tighter text-[#1a1a1a]">
              {prices ? prices.regulated.heating_oil.toFixed(3) : ".- --"}
            </span>
            <span className="text-lg text-neutral-400 font-mono">€/L</span>
          </div>
          <p className="text-[10px] mt-2 text-neutral-400 font-semibold uppercase font-mono">Regulated domestic</p>
        </div>

        {/* Autogas LPG Card */}
        <div className="border-l border-neutral-200 pl-6 py-2" id="price-card-lpg">
          <p className="text-xs uppercase tracking-widest text-[#737373] mb-1 font-mono font-semibold">Plin LPG (Autogas)</p>
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-mono tracking-tighter text-[#1a1a1a]">
              {prices ? prices.regulated.lpg.toFixed(3) : ".- --"}
            </span>
            <span className="text-lg text-neutral-400 font-mono">€/L</span>
          </div>
          <p className="text-[10px] mt-2 text-neutral-400 font-semibold uppercase font-mono">Liberalized average</p>
        </div>

      </div>

      {/* Historical Developments Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-stretch pt-6">
        
        {/* Line Chart Component */}
        <div className="bg-white border border-[#f0f0f0] p-6 lg:col-span-3 flex flex-col justify-between" id="chart-panel">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400 font-mono" id="chart-title">Historical Trends</h3>
                <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-mono mt-1">Fortnightly Capped Prices Since Jan 2026</p>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono uppercase tracking-widest text-neutral-500 font-semibold">
                <div className="flex items-center gap-1.5 text-black">
                  <span className="h-1.5 w-4 bg-black inline-block" />
                  <span>Petrol 95</span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-400">
                  <span className="h-1.5 w-4 bg-neutral-300 inline-block" />
                  <span>Diesel</span>
                </div>
              </div>
            </div>

            <div className="h-72 w-full" id="fuel-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historical} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f6f6f6" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#a3a3a3" 
                    fontSize={10}
                    fontFamily="monospace"
                    tickFormatter={(val) => {
                      const p = val.split("-");
                      return p.length === 3 ? `${p[2]}.${p[1]}.` : val;
                    }}
                    tickLine={false} 
                  />
                  <YAxis 
                    stroke="#a3a3a3" 
                    fontSize={10} 
                    fontFamily="monospace"
                    domain={['dataMin - 0.02', 'dataMax + 0.02']}
                    tickLine={false}
                    tickFormatter={(val) => `€${val.toFixed(2)}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#ffffff", 
                      borderColor: "#f0f0f0", 
                      color: "#1a1a1a", 
                      borderRadius: "0px",
                      fontFamily: "var(--font-mono)",
                      fontSize: "11px",
                      boxShadow: "none"
                    }}
                    labelFormatter={(val) => `Adjustment Date: ${formattingDate(val as string)}`}
                    formatter={(val: number) => [`€${val.toFixed(3)} / L`, ""]}
                  />
                  <Line 
                    name="Bencin 95"
                    type="monotone" 
                    dataKey="petrol_95" 
                    stroke="#000000" 
                    strokeWidth={1.5} 
                    dot={{ r: 3, strokeWidth: 1, fill: "#000000" }}
                    activeDot={{ r: 5 }} 
                  />
                  <Line 
                    name="Dizel"
                    type="monotone" 
                    dataKey="diesel" 
                    stroke="#a3a3a3" 
                    strokeWidth={1.5} 
                    dot={{ r: 3, strokeWidth: 1, fill: "#a3a3a3" }}
                    activeDot={{ r: 5 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-[#fafafa] border border-[#f0f0f0] p-4 text-xs font-normal mt-6">
            <p className="text-neutral-500 leading-relaxed font-sans">
              <strong className="text-black uppercase font-mono text-[10px] tracking-widest block mb-1">State Margins Directive</strong>
              Outside motorway boundaries, local retailer margins are structurally capped. Domestic taxes (CO₂, energy contributions, and standard Slovene VAT) are added dynamically on top.
            </p>
          </div>
        </div>

        {/* Gemini Market Analysis */}
        <div className="bg-white border border-[#f0f0f0] p-6 lg:col-span-2 flex flex-col justify-between" id="gemini-panel">
          
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-black shrink-0" />
                <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400 font-mono">Gemini Insights</h4>
              </div>
              <span className="text-[10px] uppercase tracking-widest font-mono text-neutral-400 bg-neutral-100 px-2 py-0.5">Model Analysis</span>
            </div>

            {analyzing ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-4">
                <div className="h-5 w-5 border border-black border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase animate-pulse">Running market report...</p>
              </div>
            ) : aiError ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
                <span className="text-[10px] font-mono text-red-500 tracking-widest uppercase mb-2">[ OFFLINE ]</span>
                <p className="text-xs text-neutral-400 mb-4 font-mono">{aiError}</p>
                <button
                  onClick={runAiAnalysis}
                  className="bg-black hover:bg-neutral-800 text-white font-mono text-[10px] tracking-widest uppercase px-4 py-2 transition-all border border-black"
                >
                  Retry Analysis
                </button>
              </div>
            ) : geminiAnalysis ? (
              <div className="space-y-6">
                
                {/* Summary */}
                <div className="relative pl-6 border-l border-neutral-200">
                  <div className="absolute -left-[4.5px] top-1 w-2 h-2 rounded-full bg-black"></div>
                  <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-[0.15em] mb-1">Current Outlook</p>
                  <p className="text-xs leading-relaxed font-sans text-neutral-800 italic">
                    "{geminiAnalysis.summary}"
                  </p>
                </div>

                {/* Global Brent & Crude */}
                <div className="relative pl-6 border-l border-neutral-100">
                  <div className="absolute -left-[4.5px] top-1 w-2 h-2 rounded-full bg-neutral-300"></div>
                  <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-[0.15em] mb-1">Global Brent Crude Index</p>
                  <p className="text-xs leading-relaxed text-neutral-600 font-sans">
                    {geminiAnalysis.globalBrentMarket}
                  </p>
                </div>

                {/* Regulation Impact */}
                <div className="relative pl-6 border-l border-neutral-100">
                  <div className="absolute -left-[4.5px] top-1 w-2 h-2 rounded-full bg-neutral-300"></div>
                  <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-[0.15em] mb-1">Domestic Context</p>
                  <p className="text-xs leading-relaxed text-neutral-600 font-sans">
                    {geminiAnalysis.slovenianContext}
                  </p>
                </div>

                {/* Dynamic Travel Saving Tips (Styled in black box) */}
                <div className="p-4 bg-black text-white hover:bg-neutral-900 transition-colors">
                  <span className="text-[10px] uppercase font-bold font-mono tracking-[0.2em] block mb-2 text-neutral-300">Advisory Strategies</span>
                  <div className="text-[11px] leading-relaxed space-y-1.5 text-neutral-200">
                    {geminiAnalysis.savingTips.split("\n").map((tip, i) => (
                      <div key={i} className="flex gap-1.5 items-start font-mono text-[10px]">
                        <span className="text-neutral-400">•</span>
                        <span>{tip.replace(/^\d+\.\s*/, "")}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                <p className="text-xs text-neutral-400 mb-6 font-sans">Generate localized AI analytics based on current market rates and European crude metrics.</p>
                <button
                  onClick={runAiAnalysis}
                  className="bg-black hover:bg-neutral-800 text-white font-mono text-[10px] tracking-widest uppercase px-4 py-2 border border-black transition-all cursor-pointer"
                >
                  Analyze Slovenian Market
                </button>
              </div>
            )}
          </div>

          {geminiAnalysis && (
            <div className="pt-6 mt-6 border-t border-[#f0f0f0] flex items-center justify-between text-[10px] text-neutral-400 font-mono uppercase tracking-wider">
              <span>Verified: {new Date(geminiAnalysis.timestamp).toLocaleDateString()}</span>
              <button 
                onClick={runAiAnalysis}
                className="hover:text-black flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Update</span>
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
