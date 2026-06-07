import React, { useState, useEffect } from "react";
import { PredictionModel } from "../types";
import { 
  Route, 
  MapPin, 
  Gauge, 
  Calculator as CalcIcon, 
  Euro, 
  Leaf, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  PiggyBank, 
  ArrowRight,
  Sparkles,
  Info
} from "lucide-react";

interface CalculatorProps {
  prices: {
    regulated: Record<string, number>;
    updatedDate: string;
    nextAdjustmentDate: string;
    currency: string;
  } | null;
}

// Slovene popular driving presets
const COMMUTE_PRESETS = [
  { name: "Ljubljana ⇄ Maribor", distance: 130, desc: "A1 Styrian highway corridor" },
  { name: "Ljubljana ⇄ Koper", distance: 105, desc: "A1 Primorska coastal vector" },
  { name: "Ljubljana ⇄ Celje", distance: 80, desc: "Standard commuter route" },
  { name: "Ljubljana ⇄ Bled (Gorenjska)", distance: 55, desc: "High tourist transit route" },
  { name: "Maribor ⇄ Murska Sobota", distance: 50, desc: "Pomurje developmental highway" },
  { name: "Novo Mesto ⇄ Ljubljana", distance: 70, desc: "Dolenjska region connector" }
];

export default function Calculator({ prices }: CalculatorProps) {
  // Calculator States
  const [distance, setDistance] = useState<number>(130);
  const [consumption, setConsumption] = useState<number>(6.2);
  const [fuelSelection, setFuelSelection] = useState<"petrol_95" | "diesel">("petrol_95");
  const [highwayPricing, setHighwayPricing] = useState<boolean>(false);
  const [roundTrip, setRoundTrip] = useState<boolean>(true);

  // Oracle states
  const [prediction, setPrediction] = useState<PredictionModel | null>(null);
  const [loadingOracle, setLoadingOracle] = useState<boolean>(false);

  useEffect(() => {
    const fetchPrediction = async () => {
      setLoadingOracle(true);
      try {
        const res = await fetch("/api/fuel/prediction");
        if (res.ok) {
          const data = await res.json();
          setPrediction(data);
        }
      } catch (err) {
        console.error("Failed to load price adjustments prediction model", err);
      } finally {
        setLoadingOracle(false);
      }
    };
    fetchPrediction();
  }, []);

  // Compute stats
  const activeRate = prices 
    ? (highwayPricing 
        ? (fuelSelection === "petrol_95" ? 1.639 : 1.689) // Highway premiums standard
        : prices.regulated[fuelSelection])
    : 1.450;

  const totalDistance = roundTrip ? distance * 2 : distance;
  const litresNeeded = (totalDistance * consumption) / 100;
  const totalCost = litresNeeded * activeRate;

  // Slovenia gas tax emission constants (approx 2.3 kg CO2/L petrol and 2.6 kg/L diesel)
  const co2Footprint = litresNeeded * (fuelSelection === "petrol_95" ? 2.32 : 2.64);

  const applyPreset = (km: number) => {
    setDistance(km);
  };

  const formattingDateStr = (dStr?: string) => {
    if (!dStr) return "";
    const p = dStr.split("-");
    if (p.length !== 3) return dStr;
    return `${p[2]}.${p[1]}.${p[0]}`;
  };

  return (
    <div className="space-y-8" id="calculator-tab">
      
      {/* Visual Header */}
      <div className="bg-white p-6 border border-neutral-200">
        <h2 className="text-sm font-bold text-neutral-900 tracking-[0.2em] uppercase font-mono" id="calc-title">
          Fuel Cost Estimator & Fortnightly Oracle
        </h2>
        <p className="text-[11px] text-neutral-400 font-mono uppercase mt-2 select-none tracking-widest">
          Slovenian tariff analysis / dynamic 14-day models
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Journey Cost Estimator Module - 7 Columns */}
        <div className="bg-white border border-neutral-200 p-6 lg:col-span-12 xl:col-span-7" id="calculator-engine">
          <div className="flex items-center gap-2 pb-4 mb-6 border-b border-neutral-100">
            <CalcIcon className="text-black h-4 w-4" />
            <h3 className="font-bold text-xs uppercase tracking-[0.15em] font-mono text-neutral-900">Travel Cost Calculator</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Left Inputs column */}
            <div className="space-y-6">
              
              {/* Presets Grid */}
              <div>
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Popular Commutes (Preset)</span>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {COMMUTE_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => applyPreset(p.distance)}
                      className={`text-left p-3 border text-xs font-mono transition-all rounded-0 ${
                        distance === p.distance 
                          ? "bg-black border-black text-white" 
                          : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                      }`}
                    >
                      <div className="truncate font-semibold uppercase text-[9px] tracking-wider">{p.name}</div>
                      <div className="text-[9px] mt-1 text-neutral-400">{p.distance} km</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Distance Slider / Input */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                  <label htmlFor="distance-input">Journey Distance</label>
                  <span className="font-bold text-black">{distance} km</span>
                </div>
                <div className="flex gap-3">
                  <input
                    id="distance-slider"
                    type="range"
                    min="5"
                    max="500"
                    value={distance}
                    onChange={(e) => setDistance(Number(e.target.value))}
                    className="w-full h-1 bg-neutral-250 appearance-none cursor-pointer accent-black mt-2.5"
                  />
                  <input
                    id="distance-input"
                    type="number"
                    min="1"
                    max="1000"
                    value={distance}
                    onChange={(e) => setDistance(Number(e.target.value))}
                    className="w-20 px-2 py-1.5 border border-neutral-300 text-xs font-mono text-center text-neutral-800 focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              {/* Consumption Sled / Input */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                  <label htmlFor="consumption-input">Fuel Consumption</label>
                  <span className="font-bold text-black">{consumption} L / 100km</span>
                </div>
                <div className="flex gap-3">
                  <input
                    id="consumption-slider"
                    type="range"
                    min="3"
                    max="15"
                    step="0.1"
                    value={consumption}
                    onChange={(e) => setConsumption(Number(e.target.value))}
                    className="w-full h-1 bg-neutral-250 appearance-none cursor-pointer accent-black mt-2.5"
                  />
                  <input
                    id="consumption-input"
                    type="number"
                    min="1"
                    max="30"
                    step="0.1"
                    value={consumption}
                    onChange={(e) => setConsumption(Number(e.target.value))}
                    className="w-20 px-2 py-1.5 border border-neutral-300 text-xs font-mono text-center text-neutral-800 focus:outline-none focus:border-black"
                  />
                </div>
              </div>

            </div>

            {/* Right configuration Column */}
            <div className="space-y-6">
              
              {/* Selector Fuel Type */}
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Fuel Type Choice</span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setFuelSelection("petrol_95")}
                    id="calc-opt-95"
                    className={`px-4 py-3 text-[10px] font-mono uppercase tracking-widest border text-center transition-all ${
                      fuelSelection === "petrol_95"
                        ? "bg-black border-black text-white"
                        : "bg-white border-neutral-200 hover:bg-[#fafafa] text-neutral-700"
                    }`}
                  >
                    Bencin 95
                  </button>
                  <button
                    onClick={() => setFuelSelection("diesel")}
                    id="calc-opt-diesel"
                    className={`px-4 py-3 text-[10px] font-mono uppercase tracking-widest border text-center transition-all ${
                      fuelSelection === "diesel"
                        ? "bg-black border-black text-white"
                        : "bg-white border-neutral-200 hover:bg-[#fafafa] text-neutral-700"
                    }`}
                  >
                    Dizel
                  </button>
                </div>
              </div>

              {/* Highway pricing switch */}
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Retail Location Station Type</span>
                <div className="bg-[#fafafa] border border-neutral-200 p-4 space-y-3">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={highwayPricing}
                      onChange={(e) => setHighwayPricing(e.target.checked)}
                      className="h-4 w-4 border-neutral-300 text-neutral-900 focus:ring-0 mt-0.5 cursor-pointer"
                    />
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-widest font-semibold text-neutral-800 block">Apply Highway Premium</span>
                      <span className="text-[10px] text-neutral-400 mt-1 block">
                        Increases active values to match non-regulated fuel rates on trans-European motorway arcs (~€1.64-€1.69).
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Round Trip selection */}
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#525252] pt-4 border-t border-neutral-100">
                <span>Exclude Round-Trip (Vračilo)</span>
                <button
                  type="button"
                  onClick={() => setRoundTrip(!roundTrip)}
                  className={`px-3 py-1 font-semibold uppercase tracking-wider text-[9px] border transition-all ${
                    roundTrip ? "bg-black border-black text-white" : "bg-neutral-100 border-neutral-200 text-neutral-500"
                  }`}
                >
                  {roundTrip ? "Round Trip ON" : "One-Way"}
                </button>
              </div>

            </div>

          </div>

          {/* Results Block */}
          <div className="bg-[#fafafa] border border-neutral-200 p-5 mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 text-center">
            
            {/* Total Litres */}
            <div className="border-b md:border-b-0 md:border-r border-neutral-250 pb-4 md:pb-0">
              <span className="text-[9px] uppercase font-bold text-neutral-400 font-mono tracking-widest block">Total Fuel Required</span>
              <span className="text-xl font-bold font-mono text-neutral-900 mt-2 block">
                {litresNeeded.toFixed(2)} L
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block mt-1">
                over {totalDistance} km
              </span>
            </div>

            {/* Total Cost */}
            <div className="border-b md:border-b-0 md:border-r border-neutral-250 pb-4 md:pb-0">
              <span className="text-[9px] uppercase font-bold text-neutral-400 font-mono tracking-widest block flex items-center justify-center gap-1">
                <span>Estimated Price</span>
              </span>
              <span className="text-2xl font-bold font-mono text-black mt-2 block">
                €{totalCost.toFixed(2)}
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block mt-1">
                at €{activeRate.toFixed(3)}/L
              </span>
            </div>

            {/* CO2 Emissions */}
            <div>
              <span className="text-[9px] uppercase font-bold text-neutral-400 font-mono tracking-widest block flex items-center justify-center gap-1">
                <span>CO₂ Emission Offset</span>
              </span>
              <span className="text-xl font-bold font-mono text-neutral-900 mt-2 block">
                {co2Footprint.toFixed(1)} kg
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-400 block mt-1">
                estimated carbon profile
              </span>
            </div>

          </div>
        </div>

        {/* Revision Prediction Module - 5 Columns */}
        <div className="bg-white border border-neutral-200 p-6 lg:col-span-12 xl:col-span-5" id="prediction-oracle">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <TrendingUp className="text-black h-4 w-4" />
              <h3 className="font-bold text-xs uppercase tracking-[0.15em] font-mono text-neutral-900">Fortnightly Adjustment Oracle</h3>
            </div>
            <span className="border border-neutral-900 text-neutral-900 text-[8px] font-mono font-bold px-2 py-0.5">
              PREDICTIVE
            </span>
          </div>

          {loadingOracle ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3">
              <div className="h-4 w-4 border border-black border-t-transparent rounded-none animate-spin" />
              <span className="text-[10px] text-neutral-400 font-mono uppercase tracking-widest animate-pulse">Running oracle metrics...</span>
            </div>
          ) : prediction ? (
            <div className="space-y-6">
              
              {/* Big Trend indicator */}
              <div className="bg-black p-5 text-white flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest block font-mono">Standard 14d Forecast</span>
                  <span className="text-xs font-mono font-bold text-white mt-1 block uppercase">
                    Adjustment {formattingDateStr(prediction.nextAdjustmentDate)}
                  </span>
                </div>

                <div className="bg-[#1a1a1a] border border-neutral-800 px-4 py-2 text-right">
                  {prediction.predictedTrend === "UP" ? (
                    <>
                      <span className="text-[8px] font-bold text-red-400 block font-mono uppercase tracking-wider">EXPECTED SURGE</span>
                      <span className="text-sm font-bold text-white font-mono">+{prediction.predictedPriceChange.toFixed(3)} €/L</span>
                    </>
                  ) : (
                    <>
                      <span className="text-[8px] font-bold text-emerald-400 block font-mono uppercase tracking-wider">EXPECTED REPRIEVE</span>
                      <span className="text-sm font-bold text-white font-mono">-{Math.abs(prediction.predictedPriceChange).toFixed(3)} €/L</span>
                    </>
                  )}
                </div>
              </div>

              {/* Dynamic Warning Alert Box */}
              <div className="border border-neutral-200 p-4 flex gap-3 bg-[#fafafa]">
                <PiggyBank className="h-4 w-4 text-neutral-700 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-[9px] font-bold text-neutral-900 uppercase tracking-widest font-mono">Refueling Advisory Notice</h4>
                  <p className="text-[10px] text-neutral-500 leading-relaxed mt-2 uppercase font-mono tracking-wider">
                    {prediction.predictedTrend === "UP" ? "Locked-in lower regulated tariffs before Monday midnight." : "Hold off from large fill-ups until Tuesday standard cuts."}
                  </p>
                </div>
              </div>

              {/* Underlying indicators (Brent Crude / EUR-USD) */}
              <div className="grid grid-cols-2 gap-4">
                
                <div className="bg-[#fafafa] p-4 border border-neutral-200 text-center">
                  <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block font-mono">Brent Crude (BRENT)</span>
                  <span className="text-sm font-bold text-neutral-800 mt-1 block font-mono">
                    ${prediction.crudePriceOilBRENT.toFixed(2)} bbl
                  </span>
                  <span className="text-[8px] text-neutral-400 uppercase font-mono font-medium block mt-1">
                    14d Trading Average
                  </span>
                </div>

                <div className="bg-[#fafafa] p-4 border border-neutral-200 text-center">
                  <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block font-mono">EUR / USD Exchange</span>
                  <span className="text-sm font-bold text-neutral-800 mt-1 block font-mono">
                    {prediction.usdEurRate.toFixed(3)}
                  </span>
                  <span className="text-[8px] text-neutral-400 uppercase font-mono font-medium block mt-1">
                    ECB Reference Rate
                  </span>
                </div>

              </div>

              {/* Oracle explanation detail */}
              <div className="border-t border-neutral-100 pt-4 text-xs text-neutral-500 leading-relaxed space-y-2 font-sans">
                <span className="font-bold text-neutral-900 font-mono text-[9px] uppercase tracking-wider block flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-neutral-500" />
                  <span>Oracle Analysis Analysis</span>
                </span>
                <p className="text-[11px] text-neutral-500 font-serif leading-relaxed italic">
                  "{prediction.reasoning}"
                </p>
              </div>

            </div>
          ) : (
            <div className="text-center py-10 text-neutral-400 text-xs font-mono uppercase tracking-widest">
              Oracle indexes currently unpopulated.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
