export enum FuelType {
  PETROL_95 = "petrol_95",
  DIESEL = "diesel",
  PETROL_100 = "petrol_100",
  DIESEL_PREMIUM = "diesel_premium",
  LPG = "lpg",
  HEATING_OIL = "heating_oil"
}

export enum FuelBrand {
  PETROL = "Petrol",
  MOL = "MOL",
  SHELL = "Shell",
  MAXEN = "Maxen",
  OMV = "OMV", // Historical / transition
  INA = "INA"
}

export enum SloveniaRegion {
  OSREDNJESLOVENSKA = "Osrednjeslovenska",
  GORENJSKA = "Gorenjska",
  PRIMORSKA = "Primorska/Obalno-kraška",
  STAJERSKA = "Štajerska/Podravska",
  DOLENJSKA = "Dolenjska/Jugovzhodna",
  POMURSKA = "Pomurska",
  KOROSKA = "Koroška",
  SAVINJSKA = "Savinjska"
}

export interface FuelPriceItem {
  type: FuelType;
  name: string;
  price: number;
  currency: string;
  regulated: boolean;
  lastUpdated: string;
}

export interface FuelStation {
  id: string;
  name: string;
  brand: FuelBrand;
  address: string;
  region: SloveniaRegion;
  isHighway: boolean;
  latitude: number;
  longitude: number;
  prices: Partial<Record<FuelType, number>>;
  amenities: {
    hasShop: boolean;
    hasCafe: boolean;
    hasCarWash: boolean;
    hasEVCharging: boolean;
    hasAdBlue: boolean;
  };
}

export interface HistoricalPricePoint {
  date: string;
  [FuelType.PETROL_95]: number;
  [FuelType.DIESEL]: number;
  [FuelType.HEATING_OIL]?: number;
}

export interface PredictionModel {
  nextAdjustmentDate: string;
  predictedTrend: "UP" | "DOWN" | "STABLE";
  predictedPriceChange: number; // e.g. +0.023 or -0.015
  confidence: number; // percentage (e.g. 85)
  reasoning: string;
  crudePriceOilBRENT: number;
  usdEurRate: number;
}

export interface GitHubSyncState {
  connected: boolean;
  username: string;
  avatarUrl: string;
  selectedRepo: string | null;
  gistId: string | null;
  gistUrl: string | null;
  lastSyncDate: string | null;
  syncHistory: Array<{
    id: string;
    action: string;
    timestamp: string;
    status: "success" | "error";
    details: string;
    url?: string;
  }>;
}

export interface GeminiMarketAnalysis {
  timestamp: string;
  summary: string;
  globalBrentMarket: string;
  slovenianContext: string;
  savingTips: string;
}
