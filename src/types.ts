export type TradeStatus = 'open' | 'closed';
export type TradeSide = 'long' | 'short';

export interface Trade {
  id: string;
  userId: string;
  date: string;
  time: string;
  pair: string;
  symbol?: string;
  margin: string;
  type: 'profit' | 'loss';
  amount: number;
  pnl?: number;
  entryPrice?: number;
  exitPrice?: number;
  quantity?: number;
  side?: TradeSide;
  status?: TradeStatus;
  setup?: string;
  note: string;
  images: string[];
  imageUrl?: string;
  createdAt: number;
  entryDate?: string;
  exitDate?: string;
  percentage?: number;
  updatedAt: number;
}

export interface Target {
  id: string;
  userId: string;
  type: 'daily' | 'monthly' | 'custom';
  month: string;
  amount: number;
  savedAmount?: number;
  createdAt: number;
}

export interface UserSettings {
  darkMode: boolean;
  fingerprintEnabled: boolean;
  currency: string;
}
