import React, { useState, useEffect } from "react";
import { 
  Home, 
  Send, 
  RefreshCw, 
  CreditCard, 
  History, 
  Sparkles, 
  ShieldCheck, 
  Bell, 
  Menu, 
  X,
  TrendingUp,
  Clock,
  ArrowRight
} from "lucide-react";
import { Transaction, CardState } from "./types";
import DashboardOverview from "./components/DashboardOverview";
import SendMoneyForm from "./components/SendMoneyForm";
import ConvertBalanceForm from "./components/ConvertBalanceForm";
import CardManagement from "./components/CardManagement";
import TransactionsHistory from "./components/TransactionsHistory";
import AiFinancialAdvisor from "./components/AiFinancialAdvisor";
import SupabaseSetupBanner from "./components/SupabaseSetupBanner";
import { Database } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core application states
  const [cardState, setCardState] = useState<CardState>({
    isFrozen: false,
    cardNumber: "4532  8901  2345  7810",
    expiryDate: "11/30",
    cvv: "382",
    cardholderName: "SwiftPay User",
    balanceUSD: 5420.50,
    balanceNGN: 8130750.00,
    balanceGBP: 4210.20,
    balanceEUR: 3850.10,
    limits: {
      dailyLimitUSD: 5000,
      spentTodayUSD: 350.20
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({
    USD: 1.0,
    NGN: 1500.0,
    GBP: 0.78,
    EUR: 0.92,
    CAD: 1.36
  });

  const [ratesLoading, setRatesLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; initialized: boolean; supabaseUrl: string; sql: string } | null>(null);

  // Fetch rates and transactions from our custom Express server
  const fetchDbStatus = async () => {
    try {
      const res = await fetch("/api/db-status");
      const data = await res.json();
      if (data) {
        setDbStatus(data);
      }
    } catch (err) {
      console.warn("Could not retrieve DB connection status from server.", err);
    }
  };

  const fetchRates = async () => {
    try {
      const res = await fetch("/api/rates");
      const data = await res.json();
      if (data && data.rates) {
        setExchangeRates(data.rates);
      }
    } catch (err) {
      console.warn("Could not retrieve real-time live rates, utilizing static fallback.", err);
    } finally {
      setRatesLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/transactions");
      const data = await res.json();
      if (data && data.transactions) {
        setTransactions(data.transactions);
      }
    } catch (err) {
      console.warn("Could not retrieve transactions from server.", err);
    }
  };

  const fetchCardState = async () => {
    try {
      const res = await fetch("/api/card");
      const data = await res.json();
      if (data) {
        setCardState(data);
      }
    } catch (err) {
      console.warn("Could not retrieve card status from server.", err);
    }
  };

  useEffect(() => {
    fetchRates();
    fetchTransactions();
    fetchCardState();
    fetchDbStatus();

    // Poll rates every 60 seconds to simulate dynamic market volatility
    const interval = setInterval(fetchRates, 60000);
    return () => clearInterval(interval);
  }, []);

  // Action handlers that communicate with our backend APIs
  const handleSendMoney = async (txData: {
    recipient: string;
    bankName: string;
    accountNumber: string;
    amount: number;
    currency: string;
    convertedCurrency: string;
    category: string;
  }) => {
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(txData)
      });
      const data = await res.json();
      if (data.success) {
        // Sync state from server response
        fetchTransactions();
        fetchCardState();
      }
    } catch (err) {
      console.error("Error creating transaction", err);
    }
  };

  const handleConvertFunds = async (from: string, to: string, amount: number) => {
    try {
      const res = await fetch("/api/transactions/convert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ fromCurrency: from, toCurrency: to, amount })
      });
      const data = await res.json();
      if (data.success) {
        fetchTransactions();
        fetchCardState();
      }
    } catch (err) {
      console.error("Error converting funds", err);
    }
  };

  const handleToggleFreeze = async () => {
    try {
      const res = await fetch("/api/card/toggle-freeze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });
      const data = await res.json();
      if (data.success) {
        setCardState(prev => ({
          ...prev,
          isFrozen: data.isFrozen
        }));
      }
    } catch (err) {
      console.error("Error toggling freeze state", err);
    }
  };

  const sidebarItems = [
    { id: "dashboard", label: "Overview", icon: Home },
    { id: "send-money", label: "Send Money", icon: Send },
    { id: "convert", label: "Wallet Swap", icon: RefreshCw },
    { id: "cards", label: "Virtual Cards", icon: CreditCard },
    { id: "transactions", label: "Statement", icon: History },
    { id: "ai-advisor", label: "AI Advisor", icon: Sparkles, isAi: true }
  ];

  return (
    <div className="min-h-screen bg-[#0a0c10] text-white flex flex-col md:flex-row relative overflow-hidden font-sans" id="app-root-container">
      {/* Frosted Glass ambient glowing blobs */}
      <div className="absolute inset-0 z-0 opacity-50 pointer-events-none overflow-hidden">
        <div className="absolute top-[-100px] left-[10%] w-[500px] h-[500px] rounded-full blur-[120px]" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)" }}></div>
        <div className="absolute bottom-[-150px] right-[5%] w-[600px] h-[600px] rounded-full blur-[150px]" style={{ background: "radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)" }}></div>
        <div className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full blur-[100px]" style={{ background: "radial-gradient(circle, rgba(45,212,191,0.15) 0%, transparent 70%)" }}></div>
      </div>
      
      {/* SIDEBAR - DESKTOP */}
      <aside className="relative z-10 hidden md:flex flex-col w-64 bg-deep-indigo text-white p-6 justify-between border-r border-slate-200/10 shrink-0 select-none rounded-[32px] my-6 ml-6 mr-0 shadow-2xl">
        <div className="space-y-8">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-swift-green text-deep-indigo flex items-center justify-center font-extrabold text-lg shadow-sm">
              S
            </div>
            <div>
              <span className="font-display font-black text-lg tracking-tight">SwiftPay</span>
              <span className="text-[9px] bg-emerald-500/20 text-swift-green font-bold px-1.5 py-0.5 rounded-full block w-fit mt-0.5 uppercase tracking-wider">
                Institutional
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5" id="desktop-sidebar-nav">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4.5 py-3.5 rounded-xl text-xs md:text-sm font-semibold transition duration-150 cursor-pointer ${
                    isActive 
                      ? "bg-swift-green text-deep-indigo shadow-md" 
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 ${item.isAi && !isActive ? "text-swift-green" : ""}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Security Badging */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-white/50 text-xs">
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono text-[10px]">Settlements Live</span>
          </div>
          <div className="flex items-center gap-2 text-white/50 text-xs">
            <ShieldCheck className="w-4 h-4 text-swift-green shrink-0" />
            <span className="font-medium text-[10px]">PCI-DSS Compliant</span>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER */}
      <header className="md:hidden bg-deep-indigo text-white px-4 py-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-swift-green text-deep-indigo flex items-center justify-center font-extrabold text-sm">
            S
          </div>
          <span className="font-display font-black text-base tracking-tight">SwiftPay</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setActiveTab("ai-advisor")}
            className="p-2 bg-white/10 text-swift-green rounded-lg"
          >
            <Sparkles className="w-4.5 h-4.5" />
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-white/10 rounded-lg text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-deep-indigo border-t border-white/10 p-4 space-y-2 flex flex-col z-20 shadow-xl animate-fade-in">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs md:text-sm font-semibold transition ${
                    isActive 
                      ? "bg-swift-green text-deep-indigo" 
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="relative z-10 flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col justify-between" id="app-main-content">
        
        {/* Top bar for greeting and status information */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200/60 pb-5 mb-8">
          <div>
            <h1 className="text-xl md:text-2xl font-bold font-display tracking-tight text-deep-indigo">
              Welcome back, User
            </h1>
            <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span>Secure Session Active</span>
              <span className="text-slate-500/50">•</span>
              <span>Client ID: #9842</span>
              {dbStatus && (
                <>
                  <span className="text-slate-500/50">•</span>
                  <span className="flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      dbStatus.connected && dbStatus.initialized 
                        ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" 
                        : dbStatus.connected 
                          ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]" 
                          : "bg-red-400"
                    }`}></span>
                    <span className="font-mono text-[10px]">
                      {dbStatus.connected && dbStatus.initialized 
                        ? "Supabase Live Sync" 
                        : dbStatus.connected 
                          ? "Supabase Schema Missing" 
                          : "Supabase Local Fallback"}
                    </span>
                  </span>
                </>
              )}
            </p>
          </div>

          {/* Quick Rates ticker */}
          <div className="flex items-center gap-3 bg-white border border-slate-100 px-4 py-2 rounded-xl text-xs font-semibold text-deep-indigo shadow-[0px_4px_12px_rgba(26,26,78,0.01)] shrink-0">
            <span className="flex items-center gap-1 text-slate-400 font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-swift-green" />
              <span>FX Indices</span>
            </span>
            <div className="flex gap-4 font-mono font-medium text-[11px]">
              <span>USD/NGN ₦{exchangeRates.NGN || 1500}</span>
              <span>USD/GBP £{exchangeRates.GBP || 0.78}</span>
              <span>USD/EUR €{exchangeRates.EUR || 0.92}</span>
            </div>
          </div>
        </div>

        {/* Supabase Database Setup & Schema Banner */}
        {dbStatus && (
          <SupabaseSetupBanner dbStatus={dbStatus} onRefresh={fetchDbStatus} />
        )}

        {/* Tab Routing Router */}
        <div className="flex-1">
          {activeTab === "dashboard" && (
            <DashboardOverview 
              cardState={cardState} 
              transactions={transactions} 
              rates={exchangeRates} 
              onNavigate={(tab) => setActiveTab(tab)} 
            />
          )}

          {activeTab === "send-money" && (
            <SendMoneyForm 
              rates={exchangeRates} 
              onSendComplete={handleSendMoney} 
              onNavigate={(tab) => setActiveTab(tab)} 
            />
          )}

          {activeTab === "convert" && (
            <ConvertBalanceForm 
              cardState={cardState} 
              rates={exchangeRates} 
              onConvertComplete={handleConvertFunds} 
              onNavigate={(tab) => setActiveTab(tab)} 
            />
          )}

          {activeTab === "cards" && (
            <CardManagement 
              cardState={cardState} 
              onToggleFreeze={handleToggleFreeze} 
              onCardStateChange={fetchCardState}
            />
          )}

          {activeTab === "transactions" && (
            <TransactionsHistory 
              transactions={transactions} 
            />
          )}

          {activeTab === "ai-advisor" && (
            <AiFinancialAdvisor />
          )}
        </div>

        {/* Shared Footer block */}
        <footer className="mt-12 pt-6 border-t border-slate-200/50 text-center text-xs text-slate-400 space-y-1.5 font-sans">
          <p>© 2026 SwiftPay Finance Group Inc. All rights reserved.</p>
          <p className="max-w-2xl mx-auto text-[10px] leading-relaxed">
            SwiftPay is a registered financial technology service provider. Cross-border exchange settlements are executed securely in association with licensed global custodian institutions and partner clearinghouses.
          </p>
        </footer>

      </main>

    </div>
  );
}
