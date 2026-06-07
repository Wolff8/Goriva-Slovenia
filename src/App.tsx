/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  FuelPriceItem, 
  FuelStation, 
  HistoricalPricePoint 
} from "./types";
import Dashboard from "./components/Dashboard";
import MapGrid from "./components/MapGrid";
import Calculator from "./components/Calculator";
import GitHubHub from "./components/GitHubHub";
import { 
  BarChart3, 
  MapPin, 
  Calculator as CalcIcon, 
  Github, 
  Sparkles, 
  TrendingUp, 
  Calendar,
  Layers,
  Fuel,
  Network
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "stations" | "calculator" | "github-hub">("dashboard");
  const [prices, setPrices] = useState<any>(null);
  const [historical, setHistorical] = useState<HistoricalPricePoint[]>([]);
  const [stations, setStations] = useState<FuelStation[]>([]);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const fetchAppData = async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch in parallel
      const [pricesRes, historicalRes, stationsRes] = await Promise.all([
        fetch("/api/fuel/prices"),
        fetch("/api/fuel/historical"),
        fetch("/api/fuel/stations")
      ]);

      if (!pricesRes.ok || !historicalRes.ok || !stationsRes.ok) {
        throw new Error("Unable to synchronize with national fuel pricing database.");
      }

      const [pricesData, historicalData, stationsData] = await Promise.all([
        pricesRes.json(),
        historicalRes.json(),
        stationsRes.json()
      ]);

      setPrices(pricesData);
      setHistorical(historicalData);
      setStations(stationsData);
    } catch (err: any) {
      setError(err.message || "Failed to make connections with the server endpoints.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppData();
  }, []);

  return (
    <div className="min-h-screen bg-[#fafafa] pb-24 text-[#1a1a1a]">
      
      {/* Top Professional Decorative Bar */}
      <div className="bg-black text-neutral-400 py-1.5 px-6 flex items-center justify-between text-[10px] font-mono tracking-[0.16em] uppercase border-b border-neutral-900" id="decorative-top-ribbon">
        <div className="flex items-center gap-4">
          <span>PORTAL: GORIVA-SLOVENIJA</span>
          <span className="hidden md:inline text-neutral-700">|</span>
          <span className="hidden md:inline font-light">REPUBLIC OF SLOVENIA INDEX</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-400 animate-pulse" />
          <span className="text-[9px]">LIVE REVISION SYNCHRONIZED</span>
        </div>
      </div>

      {/* Main Structural Navbar Header */}
      <header className="bg-white border-b border-[#f0f0f0] sticky top-0 z-50" id="app-main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Branding Logo */}
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-black shrink-0" />
              <div>
                <h1 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1a1a1a] leading-none">
                  GORIVA<span className="font-light text-neutral-400">SLO</span>
                </h1>
                <p className="text-[9px] text-neutral-400 uppercase tracking-widest font-mono mt-1">
                  National Fuel Index
                </p>
              </div>
            </div>

            {/* Main Tabs Navigation */}
            <nav className="flex items-center gap-4 sm:gap-6 font-mono" id="navbar-tabs">
              
              <button
                id="tab-dashboard"
                onClick={() => setActiveTab("dashboard")}
                className={`inline-flex items-center gap-1.5 py-1.5 text-xs tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === "dashboard"
                    ? "text-black border-b border-black font-semibold"
                    : "text-neutral-400 hover:text-black"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">Dashboard</span>
              </button>

              <button
                id="tab-stations"
                onClick={() => setActiveTab("stations")}
                className={`inline-flex items-center gap-1.5 py-1.5 text-xs tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === "stations"
                    ? "text-black border-b border-black font-semibold"
                    : "text-neutral-400 hover:text-black"
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">Locator</span>
              </button>

              <button
                id="tab-calculator"
                onClick={() => setActiveTab("calculator")}
                className={`inline-flex items-center gap-1.5 py-1.5 text-xs tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === "calculator"
                    ? "text-black border-b border-black font-semibold"
                    : "text-neutral-400 hover:text-black"
                }`}
              >
                <CalcIcon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">Cost Advisor</span>
              </button>

              <button
                id="tab-github-hub"
                onClick={() => setActiveTab("github-hub")}
                className={`inline-flex items-center gap-1.5 py-1.5 text-xs tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === "github-hub"
                    ? "text-black border-b border-black font-semibold"
                    : "text-neutral-400 hover:text-black"
                }`}
              >
                <Github className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">Git Hub</span>
              </button>

            </nav>

          </div>
        </div>
      </header>

      {/* Main Body Content Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        
        {loading ? (
          /* BIG LOADING SHIMMER */
          <div className="bg-white border border-[#f0f0f0] p-24 text-center my-12 flex flex-col items-center justify-center space-y-4">
            <div className="h-6 w-6 border-b border-black rounded-full animate-spin" />
            <p className="text-xs text-neutral-400 font-mono tracking-widest uppercase animate-pulse">Syncing live slovenian market structures...</p>
          </div>
        ) : error ? (
          /* AUDIT DUPLEX ERROR BLOCK */
          <div className="bg-white border border-red-200 p-12 text-center max-w-lg mx-auto my-12 flex flex-col items-center justify-center">
            <span className="text-xs font-mono text-red-500 mb-3 uppercase tracking-widest">[ SYSTEM_DISCONNECT ]</span>
            <h3 className="font-semibold text-[#1a1a1a] text-sm uppercase tracking-wider">Synchronization Offline</h3>
            <p className="text-xs text-neutral-400 mt-2 leading-relaxed font-mono">
              {error}
            </p>
            <button
              onClick={fetchAppData}
              className="mt-6 bg-black hover:bg-neutral-800 text-white font-mono text-[10px] tracking-wider uppercase px-6 py-2 border border-black transition-all"
            >
              Retry Sync Handshake
            </button>
          </div>
        ) : (
          /* CORE NAV ROUTER */
          <div className="transition-all duration-300">
            {activeTab === "dashboard" && (
              <Dashboard 
                prices={prices} 
                historical={historical} 
                onRefreshAll={fetchAppData} 
              />
            )}
            {activeTab === "stations" && (
              <MapGrid 
                stations={stations} 
              />
            )}
            {activeTab === "calculator" && (
              <Calculator 
                prices={prices} 
              />
            )}
            {activeTab === "github-hub" && (
              <GitHubHub 
                prices={prices} 
                stations={stations} 
              />
            )}
          </div>
        )}

      </main>

    </div>
  );
}

