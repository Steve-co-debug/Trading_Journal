import Dexie, { type Table } from 'dexie';

export interface LocalTrade {
  id?: number;
  type: 'profit' | 'loss';
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  pair: string;
  margin: string;
  note: string;
  amount: number;
  images: string[]; // Base64 strings
  createdAt: number;
}

export interface LocalTarget {
  id?: number;
  type: 'daily' | 'monthly';
  month: string; // YYYY-MM
  amount: number;
  savedAmount?: number;
}

export interface UserSettings {
  id: string; // 'current'
  darkMode: boolean;
  passcode: string | null;
  fingerprintEnabled: boolean;
  currency: string;
}

export class TradeJournalDB extends Dexie {
  trades!: Table<LocalTrade>;
  targets!: Table<LocalTarget>;
  settings!: Table<UserSettings>;

  constructor() {
    super('TradeJournalDB');
    this.version(2).stores({
      trades: '++id, date, type, pair, createdAt',
      targets: '++id, type, month',
      settings: 'id'
    });
  }
}

export const db = new TradeJournalDB();

// Initialize settings
db.on('populate', () => {
  db.settings.add({
    id: 'current',
    darkMode: false,
    passcode: null,
    fingerprintEnabled: false,
    currency: '$'
  });
});
