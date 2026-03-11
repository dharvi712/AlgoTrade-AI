import { StockQuote, HistoricalData } from '../types';

export const fetchStockQuote = async (symbol: string): Promise<StockQuote> => {
  const response = await fetch(`/api/stock/${symbol}`);
  if (!response.ok) throw new Error('Failed to fetch stock quote');
  return response.json();
};

export const fetchHistoricalData = async (symbol: string, period1?: string): Promise<HistoricalData[]> => {
  const url = `/api/history/${symbol}${period1 ? `?period1=${period1}` : ''}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch historical data');
  return response.json();
};
