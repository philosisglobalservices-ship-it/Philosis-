import React, { useState, useEffect } from "react";
import { 
  ArrowRight, 
  RefreshCw, 
  CheckCircle2, 
  Sparkles, 
  TrendingUp, 
  AlertCircle
} from "lucide-react";
import { CardState } from "../types";

interface ConvertBalanceFormProps {
  cardState: CardState;
  rates: Record<string, number>;
  onConvertComplete: (from: string, to: string, amount: number) => void;
  onNavigate: (tab: string) => void;
}

export default function ConvertBalanceForm({ cardState, rates, onConvertComplete, onNavigate }: ConvertBalanceFormProps) {
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("NGN");
  const [amount, setAmount] = useState("");
  const [exchangeRate, setExchangeRate] = useState(1500);
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [fee, setFee] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const rateSource = rates[fromCurrency] || 1;
    const rateTarget = rates[toCurrency] || 1;
    const calculatedRate = parseFloat((rateTarget / rateSource).toFixed(4));
    setExchangeRate(calculatedRate);

    const numAmount = parseFloat(amount) || 0;
    setConvertedAmount(parseFloat((numAmount * calculatedRate).toFixed(2)));
    setFee(parseFloat((numAmount * 0.005).toFixed(2))); // 0.5% conversion fee
  }, [amount, fromCurrency, toCurrency, rates]);

  const getAvailableBalance = (currency: string) => {
    switch (currency) {
      case "USD": return cardState.balanceUSD;
      case "NGN": return cardState.balanceNGN;
      case "GBP": return cardState.balanceGBP;
      case "EUR": return cardState.balanceEUR;
      default: return 0;
    }
  };

  const handleMaxAmount = () => {
    const maxVal = getAvailableBalance(fromCurrency);
    setAmount(maxVal.toString());
  };

  const handleSwapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (fromCurrency === toCurrency) {
      setErrorMsg("Source and target currencies must be distinct.");
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg("Please enter a valid amount greater than 0.");
      return;
    }

    const currentBalance = getAvailableBalance(fromCurrency);
    if (numAmount > currentBalance) {
      setErrorMsg(`Insufficient balance in your ${fromCurrency} wallet. Available: ${currentBalance.toLocaleString()}`);
      return;
    }

    setIsSubmitting(true);

    // Simulate in-app wallet FX conversion delay
    setTimeout(() => {
      onConvertComplete(fromCurrency, toCurrency, numAmount);
      setSuccess(true);
      setIsSubmitting(false);
    }, 1200);
  };

  const getCurrencySymbol = (curr: string) => {
    switch (curr) {
      case "USD": return "$";
      case "NGN": return "₦";
      case "GBP": return "£";
      case "EUR": return "€";
      default: return "";
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto bg-white p-8 rounded-2xl shadow-[0px_8px_30px_rgba(26,26,78,0.12)] border border-slate-100 text-center space-y-6 animate-fade-in" id="convert-success-card">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold font-display text-deep-indigo">Balances Swapped Instantly!</h2>
          <p className="text-slate-500 text-sm">
            Your internal wallets have been updated with zero market delay.
          </p>
        </div>

        <div className="bg-slate-50 p-5 rounded-xl text-left space-y-3 border border-slate-100 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Converted Out</span>
            <span className="font-semibold text-deep-indigo">{getCurrencySymbol(fromCurrency)}{parseFloat(amount).toLocaleString()} {fromCurrency}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Converted In</span>
            <span className="font-bold text-swift-green">{getCurrencySymbol(toCurrency)}{(convertedAmount - fee).toLocaleString()} {toCurrency}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Guaranteed Rate</span>
            <span className="font-semibold text-deep-indigo">1 {fromCurrency} = {getCurrencySymbol(toCurrency)}{exchangeRate} {toCurrency}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">In-Wallet conversion fee (0.5%)</span>
            <span className="font-semibold text-deep-indigo">{getCurrencySymbol(fromCurrency)}{fee.toLocaleString()} {fromCurrency}</span>
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => {
              setAmount("");
              setSuccess(false);
            }}
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-deep-indigo font-semibold py-4 rounded-xl transition cursor-pointer text-sm"
          >
            Convert More
          </button>
          <button 
            onClick={() => onNavigate("dashboard")}
            className="flex-1 bg-deep-indigo hover:bg-deep-indigo/90 text-white font-semibold py-4 rounded-xl transition cursor-pointer text-sm"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="convert-funds-screen">
      
      {/* Left Column: Input Panel */}
      <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white p-6 md:p-8 rounded-2xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold font-display text-deep-indigo">Wallet Exchange</h2>
          <p className="text-slate-400 text-xs">Convert held balances instantly to lock in favorable exchange indices.</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs font-semibold border border-red-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* From Currency Selector & Balance Display */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="from-curr">
                Convert From
              </label>
              <button 
                type="button"
                onClick={handleMaxAmount}
                className="text-xs font-bold text-swift-green hover:underline cursor-pointer"
              >
                Use Max (Available: {getCurrencySymbol(fromCurrency)}{getAvailableBalance(fromCurrency).toLocaleString()})
              </button>
            </div>
            
            <select
              id="from-curr"
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-semibold focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
            >
              <option value="USD">USD - US Dollar Wallet</option>
              <option value="NGN">NGN - Nigerian Naira Wallet</option>
              <option value="GBP">GBP - British Pound Wallet</option>
              <option value="EUR">EUR - Euro Wallet</option>
            </select>
          </div>

          {/* Swap Trigger Visual */}
          <div className="flex justify-center -my-2">
            <button
              type="button"
              onClick={handleSwapCurrencies}
              className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 hover:bg-swift-green/20 hover:border-swift-green/40 text-deep-indigo flex items-center justify-center transition duration-150 cursor-pointer"
              title="Swap Currencies"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* To Currency Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="to-curr">
              Convert To
            </label>
            <select
              id="to-curr"
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-semibold focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
            >
              <option value="NGN">NGN - Nigerian Naira Wallet</option>
              <option value="USD">USD - US Dollar Wallet</option>
              <option value="EUR">EUR - Euro Wallet</option>
              <option value="GBP">GBP - British Pound Wallet</option>
            </select>
          </div>

          {/* Amount Input with Large Prefix Symbol */}
          <div className="flex flex-col gap-1.5" id="convert-input-component">
            <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="convert-amount">
              Exchange Amount
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 font-display font-extrabold text-2xl text-deep-indigo">
                {getCurrencySymbol(fromCurrency)}
              </span>
              <input 
                id="convert-amount"
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-11 pr-16 py-4 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-display font-semibold text-xl focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all"
              />
              <span className="absolute right-4 font-bold text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                {fromCurrency}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic primary CTA button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[56px] bg-swift-green hover:bg-swift-green/90 text-deep-indigo font-extrabold rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-md text-sm md:text-base uppercase tracking-wider disabled:opacity-50"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-deep-indigo border-t-transparent rounded-full animate-spin"></div>
              <span>Converting...</span>
            </div>
          ) : (
            <>
              <span>Execute Balance Conversion</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>

      {/* Right Column: Information Insights */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 space-y-4">
          <h3 className="font-display font-semibold text-lg text-deep-indigo">FX Quote Overview</h3>
          
          <div className="space-y-3.5 text-sm font-medium text-slate-500">
            <div className="flex justify-between">
              <span>Conversion exchange rate</span>
              <span className="text-deep-indigo font-bold font-mono">1 {fromCurrency} = {getCurrencySymbol(toCurrency)}{exchangeRate} {toCurrency}</span>
            </div>
            
            <div className="flex justify-between">
              <span>Dynamic Intermediary Fee (0.5%)</span>
              <span className="text-deep-indigo font-semibold">{fee ? `${getCurrencySymbol(fromCurrency)}${fee.toLocaleString()} ${fromCurrency}` : "--"}</span>
            </div>

            <div className="h-px bg-slate-100 my-2"></div>

            <div className="flex justify-between items-center">
              <span className="text-deep-indigo font-semibold">Net Received in Destination</span>
              <span className="text-swift-green text-xl font-bold font-display">
                {convertedAmount ? `${getCurrencySymbol(toCurrency)}${(convertedAmount - (fee * exchangeRate)).toLocaleString()}` : "0.00"} {toCurrency}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic trend preview with AI tag */}
        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>AI Rate Advisory</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            The market indicates high volatility indexes on {fromCurrency} / {toCurrency} due to macro-economic reports. Locking in this conversion rate guarantees your funds against sudden fluctuations for the next 24 hours.
          </p>
          <button 
            type="button"
            onClick={() => onNavigate("ai-advisor")}
            className="text-xs font-bold text-swift-green flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>Discuss liquidity with SwiftPay AI Advisor</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

    </div>
  );
}
