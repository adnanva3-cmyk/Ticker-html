import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Globe, 
  BarChart3, 
  Zap,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  ResponsiveContainer, 
  YAxis 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for tailwind class merging
 */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  history: { time: number; value: number }[];
  type: 'index' | 'stock' | 'commodity';
}

interface TrendItem {
  label: string;
  value: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

// --- Mock Data Generator (Simulating Live Feed) ---
const INITIAL_SYMBOLS: MarketData[] = [
  { symbol: 'S&P 500', name: 'Standard & Poor 500', price: 5123.42, change: 12.5, changePercent: 0.24, type: 'index', history: [] },
  { symbol: 'NASDAQ', name: 'Nasdaq Composite', price: 16274.94, change: -45.2, changePercent: -0.28, type: 'index', history: [] },
  { symbol: 'DOW J', name: 'Dow Jones Industrial', price: 38904.04, change: 88.1, changePercent: 0.23, type: 'index', history: [] },
  { symbol: 'FTSE 100', name: 'London Stock Exchange', price: 7659.74, change: 15.3, changePercent: 0.20, type: 'index', history: [] },
  { symbol: 'NIKKEI', name: 'Nikkei 225', price: 39598.71, change: 324.1, changePercent: 0.82, type: 'index', history: [] },
  { symbol: 'AAPL', name: 'Apple Inc.', price: 170.12, change: -1.45, changePercent: -0.85, type: 'stock', history: [] },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 875.28, change: 24.15, changePercent: 2.84, type: 'stock', history: [] },
  { symbol: 'TSLA', name: 'Tesla, Inc.', price: 175.34, change: -3.12, changePercent: -1.75, type: 'stock', history: [] },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 406.32, change: 2.15, changePercent: 0.53, type: 'stock', history: [] },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.65, change: 0.85, changePercent: 0.60, type: 'stock', history: [] },
  { symbol: 'GOLD', name: 'Gold Futures', price: 2165.40, change: 12.30, changePercent: 0.57, type: 'commodity', history: [] },
  { symbol: 'CRUDE', name: 'WTI Crude Oil', price: 78.15, change: -0.45, changePercent: -0.57, type: 'commodity', history: [] },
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

// --- Components ---

const Sparkline = ({ data, color }: { data: any[], color: string }) => (
  <div className="h-24 w-48">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <YAxis hide domain={['auto', 'auto']} />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fillOpacity={1}
          fill={`url(#gradient-${color})`}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

const MarketCard = ({ data }: { data: MarketData, key?: string | number }) => {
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
          <div className={cn(
            "flex flex-col",
            isPositive ? "text-emerald-400" : "text-red-400"
          )}>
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
        <Sparkline data={data.history} color={color} />
      </div>
    </div>
  );
};

const MainMarquee = ({ markets }: { markets: MarketData[] }) => {
  return (
    <div className="relative flex overflow-x-hidden flex-1">
      <div className="animate-main-marquee whitespace-nowrap flex items-center h-full">
        {[...markets, ...markets].map((m, idx) => (
          <MarketCard key={`${m.symbol}-${idx}`} data={m} />
        ))}
      </div>
    </div>
  );
};

const Marquee = ({ items }: { items: TrendItem[] }) => {
  return (
    <div className="relative flex overflow-x-hidden bg-emerald-500/5 border-t border-white/5 py-4">
      <div className="animate-marquee whitespace-nowrap flex items-center">
        {[...items, ...items, ...items].map((item, idx) => (
          <div key={idx} className="mx-16 flex items-center gap-4">
            <span className="text-[10px] font-mono text-white/20 tracking-[0.3em] uppercase">Trending</span>
            <span className="text-2xl font-bold tracking-tight uppercase">{item.label}</span>
            <span className={cn(
              "px-3 py-1 rounded text-[10px] font-black uppercase tracking-wider",
              item.sentiment === 'positive' ? "bg-emerald-500/20 text-emerald-400" :
              item.sentiment === 'negative' ? "bg-red-500/20 text-red-400" :
              "bg-white/10 text-white/60"
            )}>
              {item.value}
            </span>
            <div className="w-1.5 h-1.5 rounded-full bg-white/10 ml-6" />
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [markets, setMarkets] = useState<MarketData[]>([]);
  const [time, setTime] = useState(new Date());

  // Precise Clock Update
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Initialize history
  useEffect(() => {
    const initial = INITIAL_SYMBOLS.map(s => ({
      ...s,
      history: Array.from({ length: 20 }, (_, i) => ({
        time: i,
        value: s.price * (1 + (Math.random() - 0.5) * 0.02)
      }))
    }));
    setMarkets(initial);
  }, []);

  // Live Update Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setMarkets(prev => prev.map(m => {
        const jitter = (Math.random() - 0.5) * (m.price * 0.001);
        const newPrice = m.price + jitter;
        const newHistory = [...m.history.slice(1), { time: Date.now(), value: newPrice }];
        const newChange = newPrice - (m.price - m.change);
        const newPercent = (newChange / (newPrice - newChange)) * 100;

        return {
          ...m,
          price: newPrice,
          change: newChange,
          changePercent: newPercent,
          history: newHistory
        };
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const row1Markets = markets.slice(0, 6);
  const row2Markets = markets.slice(6);

  return (
    <div 
      className="bg-[#020202] text-white overflow-hidden flex flex-col font-sans select-none relative"
      style={{ width: '5506px', height: '605px' }}
    >
      {/* Terminal Heartbeat Indicator (Top Left Corner) */}
      <div className="absolute top-0 left-0 w-1 h-1 bg-emerald-500/20 z-50 animate-pulse" />

      {/* Header / Top Bar */}
      <div className="flex items-center justify-between px-16 py-6 border-b border-white/5 bg-black">
        <div className="flex items-center gap-12">
          {/* BeBright Company Logo */}
          <div className="flex flex-col items-start mr-6 group">
            <div className="flex items-start gap-0 relative">
              <div className="flex items-baseline">
                <span className="text-6xl font-bold tracking-[-0.08em] text-white leading-none" style={{ fontFamily: 'system-ui, sans-serif' }}>
                  Be<span className="tracking-[-0.05em]">Bright</span>
                </span>
              </div>
              {/* Butterfly Icon - Positioned specifically like the screenshot */}
              <div className="absolute -top-6 left-[4.2rem] flex items-center">
                <div className="relative w-12 h-12">
                  {/* Left Wing */}
                  <div 
                    className="absolute bottom-0 right-1/2 w-7 h-10 bg-gradient-to-tr from-[#FF6B00] via-[#FF9E00] to-[#FFCC00] opacity-95"
                    style={{ 
                      borderRadius: '100% 100% 0% 100%',
                      transform: 'rotate(-15deg) translateX(2px)',
                      filter: 'drop-shadow(0 0 2px rgba(255,107,0,0.3))'
                    }} 
                  />
                  {/* Right Wing */}
                  <div 
                    className="absolute bottom-0 left-1/2 w-7 h-10 bg-gradient-to-tl from-[#0047FF] via-[#0094FF] to-[#00F0FF] opacity-95"
                    style={{ 
                      borderRadius: '100% 100% 100% 0%',
                      transform: 'rotate(15deg) translateX(-2px)',
                      filter: 'drop-shadow(0 0 2px rgba(0,71,255,0.3))'
                    }} 
                  />
                </div>
              </div>
            </div>
            <span className="text-[11px] font-medium tracking-[0.15em] text-white/40 uppercase ml-1 mt-1">
              Brighten the experience
            </span>
          </div>

          <div className="h-12 w-px bg-white/10 mx-2" />

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Activity className="text-black" size={28} strokeWidth={3} />
            </div>
            <h1 className="text-5xl font-black tracking-tighter uppercase italic">Terminal<span className="text-emerald-500">Live</span></h1>
          </div>
          
          <div className="h-12 w-px bg-white/10 mx-4" />
          
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.4em]">Market Status</span>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
              <span className="text-xl font-black text-emerald-500 uppercase tracking-[0.2em]">Open</span>
            </div>
          </div>
        </div>

        <div className="flex gap-24 items-center">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.4em]">Global Volume</span>
            <span className="text-3xl font-black tracking-tight">4.28B <span className="text-sm text-white/30 font-normal italic ml-1">USD</span></span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.4em]">Server Time</span>
            <span className="text-3xl font-mono font-bold tracking-tight text-white/90">
              {time.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area - Two Rows of Marquees */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Row 1: Indices */}
        <div className="flex-1 flex flex-col border-b border-white/5">
          <div className="px-16 py-2 bg-white/[0.01] border-b border-white/5 flex items-center gap-3">
            <Globe size={14} className="text-white/20" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">Global Indices & Major Markets</span>
          </div>
          <div className="flex-1 flex overflow-hidden">
            <MainMarquee markets={row1Markets} />
          </div>
        </div>

        {/* Row 2: Stocks & Commodities */}
        <div className="flex-1 flex flex-col">
          <div className="px-16 py-2 bg-white/[0.01] border-b border-white/5 flex items-center gap-3">
            <BarChart3 size={14} className="text-white/20" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">US Equities & Global Commodities</span>
          </div>
          <div className="flex-1 flex overflow-hidden">
            <MainMarquee markets={row2Markets} />
          </div>
        </div>
      </div>

      {/* Bottom Marquee */}
      <Marquee items={TRENDS} />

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
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
