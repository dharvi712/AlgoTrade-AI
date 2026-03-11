import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, Brain, Wallet, History, Search, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';
import { fetchStockQuote, fetchHistoricalData } from '../services/api';
import { getStockPrediction } from '../services/gemini';
import { StockQuote, HistoricalData, Prediction, UserProfile, Trade } from '../types';
import { db, collection, addDoc, serverTimestamp, query, where, onSnapshot, doc, setDoc } from '../firebase';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface DashboardProps {
  user: UserProfile;
}

export const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [symbol, setSymbol] = useState('AAPL');
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [history, setHistory] = useState<HistoricalData[]>([]);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [stopLoss, setStopLoss] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState<string>('');

  useEffect(() => {
    loadData(symbol);
    
    const q = query(collection(db, 'trades'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tradeList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trade));
      setTrades(tradeList.sort((a, b) => b.timestamp?.seconds - a.timestamp?.seconds));
    });

    return () => unsubscribe();
  }, [user.uid]);

  const loadData = async (s: string) => {
    setLoading(true);
    try {
      const [q, h] = await Promise.all([
        fetchStockQuote(s),
        fetchHistoricalData(s)
      ]);
      setQuote(q);
      setHistory(h);
      
      const pred = await getStockPrediction(s, h);
      setPrediction(pred);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTrade = async (type: 'BUY' | 'SELL') => {
    if (!quote) return;
    
    const totalCost = quote.regularMarketPrice * quantity;
    if (type === 'BUY' && totalCost > user.balance) {
      alert("Insufficient balance");
      return;
    }

    try {
      const tradeData = {
        userId: user.uid,
        symbol: quote.symbol,
        type,
        quantity,
        price: quote.regularMarketPrice,
        timestamp: serverTimestamp(),
        stopLoss: stopLoss ? parseFloat(stopLoss) : null,
        takeProfit: takeProfit ? parseFloat(takeProfit) : null
      };

      await addDoc(collection(db, 'trades'), tradeData);
      
      const newBalance = type === 'BUY' ? user.balance - totalCost : user.balance + totalCost;
      await setDoc(doc(db, 'users', user.uid), { ...user, balance: newBalance });
      
      setQuantity(1);
      setStopLoss('');
      setTakeProfit('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg">
              <TrendingUp className="text-emerald-500 w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">AlgoTrade Dashboard</h1>
              <p className="text-xs text-gray-500">Real-time paper trading powered by AI</p>
            </div>
          </div>

          <div className="flex items-center gap-6 bg-[#141414] border border-white/10 px-6 py-3 rounded-2xl">
            <div className="flex items-center gap-3">
              <Wallet className="text-emerald-500 w-5 h-5" />
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold">Balance</p>
                <p className="text-lg font-mono">${user.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[10px] text-gray-500 uppercase font-bold">User</p>
                <p className="text-sm font-medium">{user.name}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#141414] border border-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={symbol}
                      onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === 'Enter' && loadData(symbol)}
                      className="bg-[#1e1e1e] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-emerald-500 w-32"
                    />
                  </div>
                  {quote && (
                    <div>
                      <h2 className="text-lg font-bold">{quote.shortName}</h2>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-mono">${quote.regularMarketPrice.toFixed(2)}</span>
                        <span className={cn(
                          "text-sm font-medium flex items-center",
                          quote.regularMarketChange >= 0 ? "text-emerald-500" : "text-red-500"
                        )}>
                          {quote.regularMarketChange >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                          {Math.abs(quote.regularMarketChangePercent).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      hide 
                    />
                    <YAxis 
                      domain={['auto', 'auto']} 
                      orientation="right"
                      stroke="#ffffff20"
                      fontSize={10}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#141414', border: '1px solid #ffffff10', borderRadius: '8px' }}
                      itemStyle={{ color: '#10b981' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="close" 
                      stroke="#10b981" 
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-[#141414] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="text-emerald-500 w-5 h-5" />
                <h3 className="font-bold">Gemini AI Market Analysis</h3>
              </div>
              
              {prediction ? (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="md:col-span-1 space-y-4">
                    <div className={cn(
                      "p-4 rounded-xl text-center",
                      prediction.suggestion === 'BUY' ? "bg-emerald-500/10 text-emerald-500" :
                      prediction.suggestion === 'SELL' ? "bg-red-500/10 text-red-500" :
                      "bg-gray-500/10 text-gray-500"
                    )}>
                      <p className="text-[10px] uppercase font-bold mb-1">Suggestion</p>
                      <p className="text-2xl font-black">{prediction.suggestion}</p>
                    </div>
                    <div className="bg-[#1e1e1e] p-4 rounded-xl text-center">
                      <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Confidence</p>
                      <p className="text-xl font-mono">{(prediction.confidence * 100).toFixed(0)}%</p>
                    </div>
                  </div>
                  <div className="md:col-span-3 bg-[#1e1e1e] p-6 rounded-xl">
                    <p className="text-sm text-gray-300 leading-relaxed italic">
                      "{prediction.reasoning}"
                    </p>
                    <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
                      <span className="text-xs text-gray-500">Target Price</span>
                      <span className="text-lg font-mono text-emerald-500">${prediction.targetPrice}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-pulse flex space-x-4">
                  <div className="flex-1 space-y-4 py-1">
                    <div className="h-4 bg-white/5 rounded w-3/4"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-white/5 rounded"></div>
                      <div className="h-4 bg-white/5 rounded w-5/6"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar: Trade & History */}
          <div className="space-y-6">
            {/* Trade Form */}
            <div className="bg-[#141414] border border-white/10 rounded-2xl p-6">
              <h3 className="font-bold mb-6">Execute Trade</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                    className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Stop Loss</label>
                    <input
                      type="number"
                      placeholder="Price"
                      value={stopLoss}
                      onChange={(e) => setStopLoss(e.target.value)}
                      className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Take Profit</label>
                    <input
                      type="number"
                      placeholder="Price"
                      value={takeProfit}
                      onChange={(e) => setTakeProfit(e.target.value)}
                      className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    onClick={() => handleTrade('BUY')}
                    className="flex-1 bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 transition-colors"
                  >
                    BUY
                  </button>
                  <button
                    onClick={() => handleTrade('SELL')}
                    className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-400 transition-colors"
                  >
                    SELL
                  </button>
                </div>
                
                {quote && (
                  <p className="text-center text-[10px] text-gray-500">
                    Est. Total: ${(quote.regularMarketPrice * quantity).toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            {/* Recent History */}
            <div className="bg-[#141414] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <History className="text-emerald-500 w-5 h-5" />
                  <h3 className="font-bold">Recent Trades</h3>
                </div>
              </div>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {trades.length === 0 ? (
                  <p className="text-center text-gray-600 text-sm py-8">No trades yet</p>
                ) : (
                  trades.map(trade => (
                    <div key={trade.id} className="flex items-center justify-between p-3 bg-[#1e1e1e] rounded-xl border border-white/5">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-1 h-8 rounded-full",
                          trade.type === 'BUY' ? "bg-emerald-500" : "bg-red-500"
                        )} />
                        <div>
                          <p className="text-sm font-bold">{trade.symbol}</p>
                          <p className="text-[10px] text-gray-500">
                            {trade.timestamp?.seconds ? format(new Date(trade.timestamp.seconds * 1000), 'MMM d, HH:mm') : 'Pending...'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-mono">${(trade.price * trade.quantity).toLocaleString()}</p>
                        <p className={cn(
                          "text-[10px] font-bold",
                          trade.type === 'BUY' ? "text-emerald-500" : "text-red-500"
                        )}>
                          {trade.type} {trade.quantity}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
