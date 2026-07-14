import React from "react";
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  CreditCard, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight,
  Sparkles,
  Search,
  Filter
} from "lucide-react";
import { Transaction, CardState } from "../types";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface DashboardOverviewProps {
  cardState: CardState;
  transactions: Transaction[];
  rates: Record<string, number>;
  onNavigate: (tab: string) => void;
}

export default function DashboardOverview({ cardState, transactions, rates, onNavigate }: DashboardOverviewProps) {
  // Format currencies beautifully
  const formatCurrency = (val: number, curr: string) => {
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: curr,
      minimumFractionDigits: 2,
    });
    return formatter.format(val);
  };

  // Simulated chart data for the current balance over the last week
  const chartData = [
    { day: "Mon", balance: 12400 },
    { day: "Tue", balance: 13100 },
    { day: "Wed", balance: 12900 },
    { day: "Thu", balance: 14500 },
    { day: "Fri", balance: 14200 },
    { day: "Sat", balance: 15100 },
    { day: "Sun", balance: 16821 }
  ];

  const totalInUSD = cardState.balanceUSD + 
    (cardState.balanceNGN / (rates.NGN || 1500)) + 
    (cardState.balanceGBP / (rates.GBP || 0.78)) + 
    (cardState.balanceEUR / (rates.EUR || 0.92));

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-overview-container">
      {/* Top Banner with AI recommendation teaser */}
      <div 
        className="bg-deep-indigo text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md relative overflow-hidden"
        id="dashboard-hero-banner"
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-swift-green opacity-10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-swift-green text-xs font-semibold w-fit">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Rate Forecast</span>
          </div>
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight font-display">
            Naira exchange rate steady at ₦1,500/$.
          </h2>
          <p className="text-white/80 text-sm max-w-xl">
            Our SwiftPay AI forecasts high liquidity this week. It is highly optimal to convert or initiate cross-border transfers now.
          </p>
        </div>
        <button 
          onClick={() => onNavigate("ai-advisor")}
          className="z-10 bg-swift-green hover:bg-swift-green/90 text-deep-indigo font-semibold px-5 py-3 rounded-xl transition duration-150 text-sm flex items-center justify-center gap-2 cursor-pointer w-full md:w-auto"
          id="ask-ai-button"
        >
          <span>Ask Advisor</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Primary Figures: Multi-currency Cards */}
      <div id="currency-balances-grid">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-lg text-deep-indigo">Wallets & Accounts</h3>
          <span className="text-xs text-slate-500 font-medium">Total Net Worth: <strong className="text-deep-indigo font-bold">{formatCurrency(totalInUSD, "USD")}</strong></span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* USD Wallet */}
          <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 flex flex-col justify-between h-40">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">US Dollar</span>
              <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-2.5 py-1 rounded-full">USD</span>
            </div>
            <div className="space-y-1">
              <div className="numeric-xl text-deep-indigo font-display">
                {formatCurrency(cardState.balanceUSD, "USD")}
              </div>
              <div className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Default Local Balance</span>
              </div>
            </div>
          </div>

          {/* NGN Wallet */}
          <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 flex flex-col justify-between h-40">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">Nigerian Naira</span>
              <span className="bg-green-50 text-green-700 font-bold text-xs px-2.5 py-1 rounded-full">NGN</span>
            </div>
            <div className="space-y-1">
              <div className="numeric-xl text-deep-indigo font-display">
                ₦{cardState.balanceNGN.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Rate: 1 USD = ₦{rates.NGN || 1500}
              </div>
            </div>
          </div>

          {/* GBP Wallet */}
          <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 flex flex-col justify-between h-40">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">British Pound</span>
              <span className="bg-indigo-50 text-indigo-700 font-bold text-xs px-2.5 py-1 rounded-full">GBP</span>
            </div>
            <div className="space-y-1">
              <div className="numeric-xl text-deep-indigo font-display">
                {formatCurrency(cardState.balanceGBP, "GBP")}
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Rate: 1 USD = £{rates.GBP || 0.78}
              </div>
            </div>
          </div>

          {/* EUR Wallet */}
          <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 flex flex-col justify-between h-40">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">Euro</span>
              <span className="bg-blue-50 text-blue-700 font-bold text-xs px-2.5 py-1 rounded-full">EUR</span>
            </div>
            <div className="space-y-1">
              <div className="numeric-xl text-deep-indigo font-display">
                {formatCurrency(cardState.balanceEUR, "EUR")}
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Rate: 1 USD = €{rates.EUR || 0.92}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Card Actions and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="dashboard-layout-grid">
        
        {/* Quick Actions & Analytics (Column: 8 of 12) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100" id="quick-actions-panel">
            <h3 className="font-display font-semibold text-lg text-deep-indigo mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <button 
                onClick={() => onNavigate("send-money")}
                className="flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-swift-green/10 rounded-xl transition duration-150 group cursor-pointer border border-transparent hover:border-swift-green/20"
              >
                <div className="w-12 h-12 rounded-full bg-deep-indigo text-white flex items-center justify-center mb-2 group-hover:bg-swift-green group-hover:text-deep-indigo transition duration-150">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-deep-indigo">Send Money</span>
                <span className="text-xs text-slate-400 mt-1">Cross-Border</span>
              </button>

              <button 
                onClick={() => onNavigate("convert")}
                className="flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-swift-green/10 rounded-xl transition duration-150 group cursor-pointer border border-transparent hover:border-swift-green/20"
              >
                <div className="w-12 h-12 rounded-full bg-deep-indigo text-white flex items-center justify-center mb-2 group-hover:bg-swift-green group-hover:text-deep-indigo transition duration-150">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-deep-indigo">Convert Funds</span>
                <span className="text-xs text-slate-400 mt-1">Instant FX swap</span>
              </button>

              <button 
                onClick={() => onNavigate("cards")}
                className="flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-swift-green/10 rounded-xl transition duration-150 group cursor-pointer border border-transparent hover:border-swift-green/20"
              >
                <div className="w-12 h-12 rounded-full bg-deep-indigo text-white flex items-center justify-center mb-2 group-hover:bg-swift-green group-hover:text-deep-indigo transition duration-150">
                  <CreditCard className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-deep-indigo">Manage Cards</span>
                <span className="text-xs text-slate-400 mt-1">Virtual Cards</span>
              </button>

              <button 
                onClick={() => onNavigate("ai-advisor")}
                className="flex flex-col items-center justify-center p-4 bg-emerald-50 hover:bg-swift-green/20 rounded-xl transition duration-150 group cursor-pointer border border-emerald-100"
              >
                <div className="w-12 h-12 rounded-full bg-swift-green text-deep-indigo flex items-center justify-center mb-2 group-hover:scale-105 transition duration-150">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-deep-indigo">AI Consultation</span>
                <span className="text-xs text-slate-500 mt-1">Free Advisor</span>
              </button>
            </div>
          </div>

          {/* Recharts Analytics Chart */}
          <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100" id="analytics-chart-panel">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-semibold text-lg text-deep-indigo">Wealth Progression</h3>
                <p className="text-slate-400 text-xs">Total consolidated balance trend (converted to USD)</p>
              </div>
              <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg text-xs font-semibold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12.4% this week</span>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={11} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "rgba(10, 12, 16, 0.85)", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", backdropFilter: "blur(12px)" }} 
                    formatter={(value) => [`$${value}`, "Consolidated Balance"]}
                  />
                  <Area type="monotone" dataKey="balance" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Live Rates & Limits Info (Column: 4 of 12) */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Card Snapshot */}
          <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100" id="card-snapshot-panel">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg text-deep-indigo">Active Virtual Card</h3>
              <button onClick={() => onNavigate("cards")} className="text-xs text-swift-green font-bold flex items-center gap-1 hover:underline">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            
            {/* Virtual Card Graphic */}
            <div className={`w-full h-48 rounded-xl p-5 text-white flex flex-col justify-between relative overflow-hidden shadow-lg transition-all duration-300 ${cardState.isFrozen ? "bg-slate-700 opacity-80" : "bg-gradient-to-br from-deep-indigo via-brand-primary to-emerald-950"}`}>
              {/* Overlay for frozen card */}
              {cardState.isFrozen && (
                <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center z-10">
                  <ShieldCheck className="w-8 h-8 text-white mb-1" />
                  <span className="font-bold text-sm tracking-widest text-white">FROZEN</span>
                </div>
              )}
              
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-white/60 tracking-wider">SwiftPay Platinum</span>
                  <div className="h-4 w-6 bg-yellow-500/80 rounded-md mt-1"></div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-emerald-400 italic">SwiftPay</span>
                </div>
              </div>

              <div>
                <div className="font-mono text-lg tracking-widest mb-1.5">{cardState.cardNumber}</div>
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="text-white/40 block text-[10px] uppercase">Cardholder</span>
                    <span className="font-semibold tracking-wide">{cardState.cardholderName}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block text-[10px] uppercase">Expires</span>
                    <span className="font-semibold">{cardState.expiryDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Daily limit tracker */}
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <span>Daily Transaction Limit</span>
                <span className="text-deep-indigo">${cardState.limits.spentTodayUSD} / ${cardState.limits.dailyLimitUSD}</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-swift-green h-full rounded-full transition-all duration-500"
                  style={{ width: `${(cardState.limits.spentTodayUSD / cardState.limits.dailyLimitUSD) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Trust indicator/Institutional Reliability Box */}
          <div className="bg-white p-6 rounded-xl border border-white/10 text-white space-y-3 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Regulatory Insured</h4>
                <p className="text-[11px] text-slate-300">Licensed and compliance guaranteed</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              All SwiftPay deposits are insured up to $250,000 via our partner clearing institutions. Transact globally with institutional security.
            </p>
          </div>

        </div>

      </div>

      {/* Recent Transactions Panel */}
      <div className="bg-white p-6 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100" id="recent-transactions-panel">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display font-semibold text-lg text-deep-indigo">Recent Activities</h3>
            <p className="text-slate-400 text-xs">Live updates of your financial movements</p>
          </div>
          <button 
            onClick={() => onNavigate("transactions")}
            className="text-xs font-bold text-swift-green bg-emerald-50 hover:bg-swift-green hover:text-white px-3 py-1.5 rounded-lg transition duration-150 flex items-center gap-1 cursor-pointer"
          >
            <span>Search & Filter</span>
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {transactions.slice(0, 4).map((tx) => (
            <div key={tx.id} className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50/50 px-2 rounded-lg transition">
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                  tx.type === "send" ? "bg-red-50 text-red-600" :
                  tx.type === "receive" ? "bg-emerald-50 text-emerald-600" :
                  "bg-indigo-50 text-indigo-600"
                }`}>
                  {tx.type === "send" ? <ArrowUpRight className="w-5 h-5" /> :
                   tx.type === "receive" ? <ArrowDownLeft className="w-5 h-5" /> :
                   <RefreshCw className="w-5 h-5" />}
                </div>
                <div>
                  <div className="font-semibold text-deep-indigo text-sm md:text-base">
                    {tx.type === "send" ? `Send to ${tx.recipient}` :
                     tx.type === "receive" ? `Receive from ${tx.sender}` :
                     `Converted to ${tx.convertedCurrency}`}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-400">{new Date(tx.timestamp).toLocaleDateString()}</span>
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-medium">{tx.category}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className={`font-semibold text-sm md:text-base font-display ${
                  tx.type === "send" ? "text-slate-800" :
                  tx.type === "receive" ? "text-emerald-600" :
                  "text-slate-800"
                }`}>
                  {tx.type === "send" ? "-" : tx.type === "receive" ? "+" : ""}
                  {tx.amount.toLocaleString()} <span className="text-xs font-bold">{tx.currency}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                  {tx.currency !== tx.convertedCurrency ? (
                    <span>≈ {tx.convertedAmount.toLocaleString()} {tx.convertedCurrency}</span>
                  ) : (
                    <span>Ref: {tx.reference}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
