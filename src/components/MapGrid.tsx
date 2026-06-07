import React, { useState } from "react";
import { FuelStation, FuelBrand, SloveniaRegion, FuelType } from "../types";
import { 
  Search, 
  MapPin, 
  Filter, 
  Zap, 
  Coffee, 
  ShoppingBag, 
  Sparkles, 
  AlertTriangle, 
  Check, 
  Droplet 
} from "lucide-react";

interface MapGridProps {
  stations: FuelStation[];
}

export default function MapGrid({ stations }: MapGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<FuelBrand | "ALL">("ALL");
  const [selectedRegion, setSelectedRegion] = useState<SloveniaRegion | "ALL">("ALL");
  const [highwayOnly, setHighwayOnly] = useState(false);
  const [hasEV, setHasEV] = useState(false);

  // Filter fuel stations
  const filtered = stations.filter(station => {
    const matchesSearch = 
      station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      station.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesBrand = selectedBrand === "ALL" || station.brand === selectedBrand;
    const matchesRegion = selectedRegion === "ALL" || station.region === selectedRegion;
    const matchesHighway = !highwayOnly || station.isHighway;
    const matchesEV = !hasEV || station.amenities.hasEVCharging;

    return matchesSearch && matchesBrand && matchesRegion && matchesHighway && matchesEV;
  });

  const getBrandBadge = (brand: FuelBrand) => {
    switch(brand) {
      case FuelBrand.PETROL:
        return "bg-black text-white border-black font-semibold uppercase font-mono text-[9px] tracking-wider";
      case FuelBrand.MOL:
        return "bg-neutral-100 text-neutral-800 border-neutral-200 uppercase font-mono text-[9px] tracking-wider";
      case FuelBrand.SHELL:
        return "bg-neutral-50 text-neutral-600 border-neutral-300 uppercase font-mono text-[9px] tracking-wider";
      case FuelBrand.MAXEN:
        return "bg-neutral-200 text-neutral-900 border-neutral-300 uppercase font-mono text-[9px] tracking-wider";
      default:
        return "bg-white text-neutral-600 border-neutral-200 uppercase font-mono text-[9px] tracking-wider";
    }
  };

  return (
    <div className="space-y-12" id="stations-tab">
      
      {/* Visual Header */}
      <div className="border-b border-[#f0f0f0] pb-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400 font-mono" id="station-map-title">
          Slovenian Station Locator
        </h2>
        <h3 className="text-3xl font-light text-[#1a1a1a] tracking-tight mt-1.5">Direct Pricing Sheets</h3>
        <p className="text-xs text-neutral-400 mt-2 font-mono">
          Search real pricing sheets inside Slovenia boundaries. Capped prices apply strictly off the highway loops.
        </p>

        {/* Filter Toolbar */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4" id="station-filters">
          
          {/* Search Box */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 h-4 w-4" />
            <input
              id="station-search-input"
              type="text"
              placeholder="Search station name, address, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-neutral-200 hover:border-neutral-300 focus:border-black rounded-none text-neutral-800 text-sm focus:outline-hidden transition-all bg-white font-sans"
            />
          </div>

          {/* Brand Filter */}
          <div>
            <select
              id="brand-filter-select"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value as any)}
              className="w-full px-3 py-2 border border-neutral-200 hover:border-slate-300 focus:border-black rounded-none text-neutral-700 text-sm focus:outline-hidden bg-white font-mono"
            >
              <option value="ALL">All Brands (Petrol, MOL, etc.)</option>
              {Object.values(FuelBrand).map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          {/* Region Filter */}
          <div>
            <select
              id="region-filter-select"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value as any)}
              className="w-full px-3 py-2 border border-neutral-200 hover:border-slate-300 focus:border-black rounded-none text-neutral-700 text-sm focus:outline-hidden bg-white font-mono"
            >
              <option value="ALL">All Slovenia Regions</option>
              {Object.values(SloveniaRegion).map(reg => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Quick Checkboxes */}
        <div className="flex flex-wrap items-center gap-6 mt-4 pt-4 border-t border-[#f0f0f0] text-xs text-neutral-500 font-mono uppercase tracking-wider">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={highwayOnly}
              onChange={(e) => setHighwayOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded-none border-neutral-300 text-black focus:ring-black cursor-pointer bg-white"
            />
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-neutral-400" />
              Highway Loops Only (+ High Markup)
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasEV}
              onChange={(e) => setHasEV(e.target.checked)}
              className="h-3.5 w-3.5 rounded-none border-neutral-300 text-black focus:ring-black cursor-pointer bg-white"
            />
            <span className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-neutral-400" />
              Ultra-Fast EV Charging
            </span>
          </label>

          <div className="ml-auto text-[10px] text-neutral-400 font-mono lowercase">
            showing {filtered.length} of {stations.length} locations
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Visual Map Simulator */}
        <div className="bg-[#111111] p-6 text-white border border-neutral-800 flex flex-col justify-between shadow-none relative overflow-hidden" id="regional-map-container">
          
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-3.5 w-3.5 text-neutral-400" />
              <h3 className="font-semibold text-xs text-white font-mono uppercase tracking-[0.2em]">Spatial Regional Map</h3>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed font-sans mt-2">
              Interactive structural map of Slovenia regions. Regulated tariffs (outside motorways) are absolutely identical across all marked territories.
            </p>
          </div>

          {/* SVG Map of Slovenia highlighting regions */}
          <div className="my-8 relative h-56 flex items-center justify-center bg-black border border-neutral-800 p-4">
            <svg viewBox="0 0 400 200" className="w-full h-full text-slate-705 font-semibold opacity-90 transition-all">
              {/* Alpine Gorenjska */}
              <path d="M 30,70 L 120,30 L 150,70 L 110,110 Z" fill="#171717" stroke="#262626" strokeWidth="1.5" className="hover:fill-neutral-800 cursor-help transition-all" title="Gorenjska" />
              {/* Osrednjeslovenska (Ljubljana Central) */}
              <path d="M 110,110 L 150,70 L 220,100 L 190,140 L 130,130 Z" fill="#171717" stroke="#262626" strokeWidth="1.5" className="hover:fill-neutral-850 cursor-help transition-all" />
              {/* Primorska (Coastal / Postojna) */}
              <path d="M 30,70 L 110,110 L 130,130 L 110,180 L 40,160 Z" fill="#171717" stroke="#262626" strokeWidth="1.5" className="hover:fill-neutral-800 cursor-help transition-all" />
              {/* Savinjska & Carinthia */}
              <path d="M 150,70 L 230,30 L 270,70 L 220,100 Z" fill="#171717" stroke="#262626" strokeWidth="1.5" className="hover:fill-neutral-850 cursor-help transition-all" />
              {/* Štajerska (Maribor) */}
              <path d="M 230,30 L 320,20 L 320,80 L 270,110 L 270,70 Z" fill="#171717" stroke="#262626" strokeWidth="1.5" className="hover:fill-neutral-800 cursor-help transition-all" />
              {/* Pomurska (Murska Sobota) */}
              <path d="M 320,20 L 380,20 L 360,70 L 320,80 Z" fill="#171717" stroke="#262626" strokeWidth="1.5" className="hover:fill-neutral-850 cursor-help transition-all" />
              {/* Dolenjska (Novo Mesto / White Carniola) */}
              <path d="M 190,140 L 220,100 L 270,110 L 290,160 L 200,190 Z" fill="#171717" stroke="#262626" strokeWidth="1.5" className="hover:fill-neutral-800 cursor-help transition-all" />

              {/* Slovenia boundary Labels */}
              <text x="75" y="75" fill="#525252" fontSize="7" fontFamily="monospace" textAnchor="middle">Gorenjska</text>
              <text x="160" y="105" fill="#525252" fontSize="7" fontFamily="monospace" textAnchor="middle">Ljubljana</text>
              <text x="70" y="130" fill="#525252" fontSize="7" fontFamily="monospace" textAnchor="middle">Primorska</text>
              <text x="210" y="65" fill="#525252" fontSize="7" fontFamily="monospace" textAnchor="middle">Savinjska</text>
              <text x="285" y="60" fill="#525252" fontSize="7" fontFamily="monospace" textAnchor="middle">Štajerska</text>
              <text x="350" y="45" fill="#525252" fontSize="7" fontFamily="monospace" textAnchor="middle">Pomurska</text>
              <text x="240" y="145" fill="#525252" fontSize="7" fontFamily="monospace" textAnchor="middle">Dolenjska</text>

              {/* Render dynamic pins for filtered stations on map */}
              {filtered.slice(0, 10).map((st) => {
                // Project lat/lng visually into map space (very approximation)
                const normX = ((st.longitude - 13.5) / (16.5 - 13.5)) * 340 + 30;
                const normY = 200 - (((st.latitude - 45.4) / (46.9 - 45.4)) * 160 + 20);
                
                return (
                  <g key={st.id} className="cursor-pointer group/pin hover:scale-135 transition-all">
                    <circle 
                      cx={normX} 
                      cy={normY} 
                      r={st.isHighway ? "4.5" : "3.5"} 
                      fill={st.isHighway ? "#e0a030" : "#ffffff"} 
                      stroke="#000000" 
                      strokeWidth="1" 
                    />
                    {st.isHighway && (
                      <circle 
                        cx={normX} 
                        cy={normY} 
                        r="8" 
                        fill="none" 
                        stroke="#e0a030" 
                        strokeWidth="0.5" 
                        className="animate-pulse" 
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="bg-black border border-neutral-850 p-3.5 text-xs space-y-2">
            <span className="font-bold text-neutral-400 font-mono text-[10px] uppercase tracking-wider block">Legend</span>
            <div className="flex items-center gap-4 text-neutral-300 font-mono text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white" />
                <span>Off-Highway (Capped)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#e0a030]" />
                <span>Highway (Free)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stations Grid List */}
        <div className="lg:col-span-2 space-y-4 max-h-[560px] overflow-y-auto pr-1" id="stations-grid-list">
          {filtered.length === 0 ? (
            <div className="bg-white border border-[#f0f0f0] p-12 text-center text-neutral-400 font-mono">
              <MapPin className="h-6 w-6 mx-auto text-neutral-300 mb-2" />
              <p className="font-semibold text-neutral-800 uppercase tracking-widest text-xs">No locations matched filters</p>
              <p className="text-[11px] text-neutral-400 mt-1">Reset your parameters above.</p>
            </div>
          ) : (
            filtered.map((station) => (
              <div 
                key={station.id}
                id={`station-row-${station.id}`}
                className="bg-white border border-[#e5e5e5] p-6 hover:border-neutral-400 transition-all relative group"
              >
                {/* Brand Tag Ribbon */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-0.5 text-[10px] rounded-none border text-center font-mono ${getBrandBadge(station.brand)}`}>
                      {station.brand}
                    </span>
                    <div>
                      <h4 className="font-semibold text-neutral-900 text-sm group-hover:text-black transition-colors font-sans">
                        {station.name}
                      </h4>
                      <p className="text-[10px] text-neutral-400 flex items-center gap-1.5 mt-1 font-mono uppercase tracking-wider">
                        <MapPin className="h-3 w-3 shrink-0 text-neutral-300" />
                        <span>{station.address}</span>
                        <span className="text-neutral-300 font-bold">•</span>
                        <span>{station.region}</span>
                      </p>
                    </div>
                  </div>
                  
                  {/* Highway Flag */}
                  {station.isHighway ? (
                    <span className="bg-black text-white text-[9px] font-mono tracking-widest px-2.5 py-1 uppercase shrink-0 self-start">
                      Highway Price
                    </span>
                  ) : (
                    <span className="bg-neutral-100 text-neutral-600 text-[9px] font-mono tracking-widest px-2.5 py-1 uppercase shrink-0 self-start">
                      Regulated
                    </span>
                  )}
                </div>

                {/* Local Price Board */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#fafafa] p-4 border border-[#f0f0f0] mt-4 text-center">
                  
                  {/* Petrol 95 */}
                  <div>
                    <span className="text-[9px] text-[#737373] uppercase tracking-widest font-semibold font-mono">Bencin 95</span>
                    <p className="text-base font-bold text-neutral-900 mt-1 font-mono">
                      {station.prices[FuelType.PETROL_95] ? `€${station.prices[FuelType.PETROL_95]!.toFixed(3)}` : "—"}
                    </p>
                  </div>

                  {/* Diesel */}
                  <div>
                    <span className="text-[9px] text-[#737373] uppercase tracking-widest font-semibold font-mono">Diesel</span>
                    <p className="text-base font-bold text-neutral-900 mt-1 font-mono">
                      {station.prices[FuelType.DIESEL] ? `€${station.prices[FuelType.DIESEL]!.toFixed(3)}` : "—"}
                    </p>
                  </div>

                  {/* Petrol 100 */}
                  <div>
                    <span className="text-[9px] text-[#737373] uppercase tracking-widest font-semibold font-mono">Bencin 100</span>
                    <p className="text-base font-bold text-neutral-900 mt-1 font-mono">
                      {station.prices[FuelType.PETROL_100] ? `€${station.prices[FuelType.PETROL_100]!.toFixed(3)}` : "—"}
                    </p>
                  </div>

                  {/* Diesel Premium */}
                  <div>
                    <span className="text-[9px] text-[#737373] uppercase tracking-widest font-semibold font-mono">Premium D.</span>
                    <p className="text-base font-bold text-neutral-900 mt-1 font-mono">
                      {station.prices[FuelType.DIESEL_PREMIUM] ? `€${station.prices[FuelType.DIESEL_PREMIUM]!.toFixed(3)}` : "—"}
                    </p>
                  </div>

                </div>

                {/* Amenity Icons */}
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest font-mono mr-1">Facilities:</span>
                  
                  {station.amenities.hasShop && (
                    <span className="inline-flex items-center text-[10px] font-mono text-neutral-600 bg-[#fafafa] border border-[#f0f0f0] px-2 py-0.5">
                      Trgovina
                    </span>
                  )}

                  {station.amenities.hasCafe && (
                    <span className="inline-flex items-center text-[10px] font-mono text-neutral-600 bg-[#fafafa] border border-[#f0f0f0] px-2 py-0.5">
                      Kavarna
                    </span>
                  )}

                  {station.amenities.hasCarWash && (
                    <span className="inline-flex items-center text-[10px] font-mono text-neutral-600 bg-[#fafafa] border border-[#f0f0f0] px-2 py-0.5">
                      Avtopralnica
                    </span>
                  )}

                  {station.amenities.hasAdBlue && (
                    <span className="inline-flex items-center text-[10px] font-mono text-neutral-650 bg-[#fafafa] border border-[#f0f0f0] px-2 py-0.5">
                      AdBlue
                    </span>
                  )}

                  {station.amenities.hasEVCharging && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-black text-white px-2 py-0.5">
                      <Zap className="h-3 w-3 text-emerald-400 animate-pulse" />
                      <span>E-Polnilnica</span>
                    </span>
                  )}
                </div>

              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}
