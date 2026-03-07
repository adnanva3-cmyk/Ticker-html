import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

// --- Types ---
interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  history: number[];
  type: 'index' | 'stock' | 'commodity';
}

interface TrendItem {
  label: string;
  value: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

// --- Mock Data ---
const INITIAL_SYMBOLS: MarketData[] = [
  { symbol: 'S&P 500', name: 'Standard & Poor 500', price: 5123.42, change: 12.5, changePercent: 0.24, type: 'index', history: [40, 45, 42, 48, 50, 47, 52, 55, 53, 58] },
  { symbol: 'NASDAQ', name: 'Nasdaq Composite', price: 16274.94, change: -45.2, changePercent: -0.28, type: 'index', history: [60, 58, 55, 52, 50, 48, 45, 42, 40, 38] },
  { symbol: 'DOW J', name: 'Dow Jones Industrial', price: 38904.04, change: 88.1, changePercent: 0.23, type: 'index', history: [30, 32, 35, 33, 38, 40, 42, 45, 48, 50] },
  { symbol: 'FTSE 100', name: 'London Stock Exchange', price: 7659.74, change: 15.3, changePercent: 0.20, type: 'index', history: [40, 42, 41, 43, 45, 44, 46, 48, 47, 49] },
  { symbol: 'NIKKEI', name: 'Nikkei 225', price: 39598.71, change: 324.1, changePercent: 0.82, type: 'index', history: [20, 25, 30, 35, 40, 45, 50, 55, 60, 65] },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 170.12, change: -1.45, changePercent: -0.85, type: 'stock', history: [50, 48, 46, 44, 42, 40, 38, 36, 34, 32] },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 875.28, change: 24.15, changePercent: 2.84, type: 'stock', history: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { symbol: 'TSLA', name: 'Tesla, Inc.', price: 175.34, change: -3.12, changePercent: -1.75, type: 'stock', history: [80, 75, 70, 65, 60, 55, 50, 45, 40, 35] },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 406.32, change: 2.15, changePercent: 0.53, type: 'stock', history: [40, 42, 44, 46, 48, 50, 52, 54, 56, 58] },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.65, change: 0.85, changePercent: 0.60, type: 'stock', history: [30, 31, 32, 33, 34, 35, 36, 37, 38, 39] },
  { symbol: 'GOLD', name: 'Gold Futures', price: 2165.40, change: 12.30, changePercent: 0.57, type: 'commodity', history: [50, 52, 54, 56, 58, 60, 62, 64, 66, 68] },
  { symbol: 'CRUDE', name: 'WTI Crude Oil', price: 78.15, change: -0.45, changePercent: -0.57, type: 'commodity', history: [40, 39, 38, 37, 36, 35, 34, 33, 32, 31] },
];

const TRENDS: TrendItem[] = [
  { label: 'AI CHIPS', value: 'BULLISH', sentiment: 'positive' },
  { label: 'FED RATES', value: 'STABLE', sentiment: 'neutral' },
  { label: 'EV DEMAND', value: 'WEAK', sentiment: 'negative' },
  { label: 'CRYPTO', value: 'VOLATILE', sentiment: 'positive' },
  { label: 'TECH EARNINGS', value: 'STRONG', sentiment: 'positive' },
  { label: 'OIL SUPPLY', value: 'TIGHT', sentiment: 'negative' },
  { label: 'RETAIL SALES', value: 'UP', sentiment: 'positive' },
  { label: 'INFLATION', value: 'COOLING', sentiment: 'positive' },
];

// --- Simple CSS Sparkline ---
const SimpleSparkline = ({ history, color }: { history: number[], color: string }) => {
  const max = Math.max(...history);
  const min = Math.min(...history);
  const range = max - min || 1;

  return (
    <div className="flex items-end gap-1 h-24 w-48 px-2">
      {history.map((val, i) => {
        const height = ((val - min) / range) * 100;
        return (
          <div 
            key={i} 
            className="flex-1 rounded-t-sm" 
            style={{ 
              height: `${Math.max(height, 5)}%`, 
              backgroundColor: color,
              opacity: 0.3 + (i / history.length) * 0.7
            }} 
          />
        );
      })}
    </div>
  );
};

const MarketCard = ({ data }: { data: MarketData }) => {
  const isPositive = data.change >= 0;
  const color = isPositive ? '#10b981' : '#ef4444';

  return (
    <div className="flex items-center gap-12 px-12 py-8 border-r border-white/5 bg-transparent min-w-[650px]">
      <div className="flex flex-col w-40">
        <span className="text-5xl font-black leading-tight tracking-tighter uppercase">{data.symbol}</span>
      </div>
      
      <div className="flex flex-col">
        <span className="text-[11px] font-mono text-white/20 uppercase tracking-[0.3em] mb-2">{data.name}</span>
        <div className="flex items-center gap-6">
          <span className="text-5xl font-mono font-medium tracking-tighter">
            {data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <div className={`flex flex-col ${isPositive ? "text-emerald-400" : "text-red-400"}`}>
            <div className="flex items-center gap-1 text-2xl font-bold">
              {isPositive ? <ArrowUpRight size={24} /> : <ArrowDownRight size={24} />}
              <span>{Math.abs(data.changePercent).toFixed(2)}%</span>
            </div>
            <span className="text-sm font-mono opacity-50">
              {isPositive ? '+' : ''}{data.change.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 ml-4">
        <SimpleSparkline history={data.history} color={color} />
      </div>
    </div>
  );
};

export default function App() {
  const [markets, setMarkets] = useState<MarketData[]>(INITIAL_SYMBOLS);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMarkets(prev => prev.map(m => {
        const jitter = (Math.random() - 0.5) * (m.price * 0.001);
        const newPrice = m.price + jitter;
        const newHistory = [...m.history.slice(1), Math.random() * 100];
        return { ...m, price: newPrice, history: newHistory };
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const row1Markets = markets.slice(0, 6);
  const row2Markets = markets.slice(6);

  return (
    <div 
      className="bg-[#020202] text-white overflow-hidden flex flex-col font-sans select-none relative"
      style={{ width: '5506px', height: '605px' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-16 py-6 border-b border-white/5 bg-black">
        <div className="flex items-center gap-12">
          <div className="flex flex-col items-start mr-6">
            <div className="flex items-baseline">
              <span className="text-6xl font-bold tracking-[-0.08em] text-white leading-none">
                Be<span className="tracking-[-0.05em]">Bright</span>
              </span>
            </div>
            <span className="text-[11px] font-medium tracking-[0.15em] text-white/40 uppercase ml-1 mt-1">
              Brighten the experience
            </span>
          </div>

          <div className="h-12 w-px bg-white/10 mx-2" />

          <div className="flex items-center gap-4">
            <h1 className="text-5xl font-black tracking-tighter uppercase italic">Terminal<span className="text-emerald-500">Live</span></h1>
          </div>
          
          <div className="h-12 w-px bg-white/10 mx-4" />
          
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.4em]">Market Status</span>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xl font-black text-emerald-500 uppercase tracking-[0.2em]">Open</span>
            </div>
          </div>
        </div>

        <div className="flex gap-24 items-center">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.4em]">Server Time</span>
            <span className="text-3xl font-mono font-bold tracking-tight text-white/90">
              {time.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 flex flex-col border-b border-white/5 overflow-hidden">
          <div className="animate-main-marquee whitespace-nowrap flex items-center h-full">
            {[...row1Markets, ...row1Markets].map((m, idx) => (
              <MarketCard key={`row1-${idx}`} data={m} />
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="animate-main-marquee whitespace-nowrap flex items-center h-full" style={{ animationDirection: 'reverse' }}>
            {[...row2Markets, ...row2Markets].map((m, idx) => (
              <MarketCard key={`row2-${idx}`} data={m} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Marquee */}
      <div className="relative flex overflow-x-hidden bg-emerald-500/5 border-t border-white/5 py-4">
        <div className="animate-marquee whitespace-nowrap flex items-center">
          {[...TRENDS, ...TRENDS, ...TRENDS].map((item, idx) => (
            <div key={idx} className="mx-16 flex items-center gap-4">
              <span className="text-[10px] font-mono text-white/20 tracking-[0.3em] uppercase">Trending</span>
              <span className="text-2xl font-bold tracking-tight uppercase">{item.label}</span>
              <span className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-wider ${
                item.sentiment === 'positive' ? "bg-emerald-500/20 text-emerald-400" :
                item.sentiment === 'negative' ? "bg-red-500/20 text-red-400" :
                "bg-white/10 text-white/60"
              }`}>
                {item.value}
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-white/10 ml-6" />
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.33%); }
        }
        @keyframes main-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 60s linear infinite;
        }
        .animate-main-marquee {
          animation: main-marquee 120s linear infinite;
        }
      `}} />
    </div>
  );
}
