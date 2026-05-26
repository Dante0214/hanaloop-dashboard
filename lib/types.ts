export interface Country {
  code: string;
  name: string;
}

export interface GhgEmission {
  yearMonth: string; // "2025-01", "2025-02", etc.
  source: string; // "electricity", "plastic 1", "truck", etc.
  emissions: number; // tons of CO2 equivalent
}

export interface Company {
  id: string;
  name: string;
  country: string; // Country.code (e.g. "US", "DE", "KR")
  emissions: GhgEmission[];
}

export interface Post {
  id: string;
  title: string;
  resourceUid: string; // Company.id
  dateTime: string; // "YYYY-MM"
  content: string;
}

export type ActivityType = "전기" | "원소재" | "운송";

export interface ActivityData {
  id: string;
  date: string; // "YYYY-MM-DD"
  activityType: ActivityType;
  description: string; // "한국전력", "플라스틱 1", "플라스틱 2", "트럭"
  amount: number;
  unit: string; // "kWh", "kg", "ton-km"
  companyId: string; // linked to Company
}

export interface EmissionFactor {
  id: string;
  activityType: ActivityType;
  description: string; // "한국전력 기본값", "플라스틱 1", etc.
  factor: number; // e.g. 0.456
  unit: string; // e.g. "kgCO2e / kWh"
  version: string; // e.g. "v1.0"
  updatedAt: string; // "YYYY-MM-DD"
}

// For version tracking of emission factors
export interface EmissionFactorHistory {
  id: string;
  factorId: string;
  activityType: ActivityType;
  description: string;
  factor: number;
  unit: string;
  version: string;
  updatedAt: string;
  changeNote: string;
}

// Product Carbon Footprint (PCF) Formula / Recipe
export interface PcfRecipe {
  id: string;
  name: string;
  targetProduct: string;
  materials: {
    materialName: string; // description matching emission factor
    qty: number;
  }[];
  energy: {
    energyName: string; // description matching emission factor
    qty: number;
  }[];
  logistics: {
    transitName: string; // description matching emission factor
    qty: number;
  }[];
}
