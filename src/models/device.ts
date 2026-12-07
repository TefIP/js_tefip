import type { TefIPLogLevel, TefIPLogSource } from './enums';

export interface Status {
  status: string;
  uptimeSeconds: number;
  startedAt: string;
}

export interface Info {
  appName: string;
  version: string;
  build: string;
  platform: string;
  locale: string;
  timeZone: string;
  mode: string;
  isActive: boolean;
  isBusy: boolean;
}

export interface SuccessResponse {
  message: string;
}

export interface LogEntry {
  id: number;
  level: TefIPLogLevel;
  source: TefIPLogSource;
  message: string;
  details?: string | null;
  createdAt: Date | null;
}

export interface LogFilters {
  level?: TefIPLogLevel;
  source?: TefIPLogSource;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
}

export interface LogQuery extends LogFilters {
  search?: string;
  includeDetails?: boolean;
}
