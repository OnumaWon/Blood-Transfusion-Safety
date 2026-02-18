
export interface MonthlyData {
  month: string;
  value: number;
  target: number;
  numerator?: number;
  denominator?: number;
}

export interface HistoricalValue {
  year: number;
  value: string; // e.g., "100% (120/120)" or "0"
  percentage?: number;
}

export interface MonthlyObservation {
  failingDepartments?: string;
  remarks?: string;
  lastUpdated?: string;
}

export interface KPIIndicator {
  id: number;
  name: string;
  source: string;
  unit: string;
  type: 'Incidence' | 'Tracer' | 'MR Audit';
  threshold: number;
  interpretation: 'Lower is better' | 'Higher is better';
  data: MonthlyData[];
  totalAverage: number;
  historical?: Record<number, HistoricalValue>;
  // Map of observations keyed by month string (e.g., "Jan 25")
  observations?: Record<string, MonthlyObservation>;
}

export interface DashboardData {
  patientCount: MonthlyData[];
  bloodUnits: MonthlyData[];
  indicators: KPIIndicator[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
