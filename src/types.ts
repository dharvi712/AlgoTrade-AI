export interface StockQuote {
  symbol: string;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  shortName: string;
  currency: string;
}

export interface HistoricalData {
  date: string;
  close: number;
  open: number;
  high: number;
  low: number;
  volume: number;
}

export interface Trade {
  id: string;
  userId: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  timestamp: any;
  stopLoss?: number;
  takeProfit?: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  age: number;
  phone: string;
  govtId: string;
  balance: number;
  createdAt: any;
}

export interface Prediction {
  symbol: string;
  suggestion: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  reasoning: string;
  targetPrice: number;
}
