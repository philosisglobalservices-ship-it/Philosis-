import React, { useState, useEffect } from "react";
import { 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  HelpCircle,
  Clock,
  Briefcase,
  Users,
  Lightbulb,
  Download,
  Share2,
  Check
} from "lucide-react";
import { ExchangeRates } from "../types";

interface SendMoneyFormProps {
  rates: Record<string, number>;
  onSendComplete: (txData: {
    recipient: string;
    bankName: string;
    accountNumber: string;
    amount: number;
    currency: string;
    convertedCurrency: string;
    category: string;
  }) => void;
  onNavigate: (tab: string) => void;
}

const NIGERIAN_BANKS = [
  "Guaranty Trust Bank (GTBank)",
  "Access Bank Nigeria",
  "Zenith Bank",
  "United Bank for Africa (UBA)",
  "First Bank of Nigeria",
  "Stanbic IBTC Bank",
  "Sterling Bank",
  "Fidelity Bank"
];

const CATEGORIES = ["Family", "Business", "Utilities", "Savings", "Education", "Investment"];

export default function SendMoneyForm({ rates, onSendComplete, onNavigate }: SendMoneyFormProps) {
  // Input states
  const [recipient, setRecipient] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [bankName, setBankName] = useState(NIGERIAN_BANKS[0]);
  const [amount, setAmount] = useState("");
  const [sourceCurrency, setSourceCurrency] = useState("USD");
  const [targetCurrency, setTargetCurrency] = useState("NGN");
  const [category, setCategory] = useState("Family");
  const [note, setNote] = useState("");

  // Rate calculations
  const [exchangeRate, setExchangeRate] = useState(1500);
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [fee, setFee] = useState(0);

  // Status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successTx, setSuccessTx] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [toastMsg, setToastMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg("");
    }, 3000);
  };

  // Automatically compute calculations based on amounts & currencies
  useEffect(() => {
    const rateSource = rates[sourceCurrency] || 1;
    const rateTarget = rates[targetCurrency] || 1;
    
    // Formula for direct exchange rate:
    const calculatedRate = parseFloat((rateTarget / rateSource).toFixed(4));
    setExchangeRate(calculatedRate);

    const numAmount = parseFloat(amount) || 0;
    setConvertedAmount(parseFloat((numAmount * calculatedRate).toFixed(2)));
    setFee(parseFloat((numAmount * 0.015).toFixed(2))); // 1.5% fee
  }, [amount, sourceCurrency, targetCurrency, rates]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!recipient) {
      setErrorMsg("Please provide a recipient name.");
      return;
    }
    if (targetCurrency === "NGN" && accountNumber.length !== 10) {
      setErrorMsg("Nigerian Bank account numbers must be exactly 10 digits.");
      return;
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg("Please enter a valid amount greater than 0.");
      return;
    }

    setIsSubmitting(true);

    // Simulate institution processing delay
    setTimeout(() => {
      onSendComplete({
        recipient,
        bankName,
        accountNumber,
        amount: numAmount,
        currency: sourceCurrency,
        convertedCurrency: targetCurrency,
        category,
      });

      setSuccessTx({
        recipient,
        bankName,
        accountNumber,
        amount: numAmount,
        currency: sourceCurrency,
        convertedAmount: parseFloat((numAmount * exchangeRate).toFixed(2)),
        convertedCurrency: targetCurrency,
        fee,
        reference: `SP-${Math.floor(100000 + Math.random() * 900000)}-TX`,
      });

      setIsSubmitting(false);
    }, 1500);
  };

  const handleReset = () => {
    setRecipient("");
    setAccountNumber("");
    setAmount("");
    setNote("");
    setSuccessTx(null);
  };

  const getCurrencySymbol = (curr: string) => {
    switch (curr) {
      case "USD": return "$";
      case "NGN": return "₦";
      case "GBP": return "£";
      case "EUR": return "€";
      case "CAD": return "C$";
      default: return "";
    }
  };

  if (successTx) {
    const handleDownloadReceiptImage = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 600;
        canvas.height = 800;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          showToast("Unable to initialize image renderer.");
          return;
        }

        // 1. Draw smooth background gradient
        const grad = ctx.createLinearGradient(0, 0, 0, 800);
        grad.addColorStop(0, "#0b0c10"); // obsidian black
        grad.addColorStop(1, "#181a20"); // dark slate
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 600, 800);

        // 2. Draw modern diagonal grids for premium feel
        ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
        ctx.lineWidth = 1;
        for (let i = -800; i < 600; i += 50) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + 800, 800);
          ctx.stroke();
        }

        // 3. Draw neon glow border around container card
        ctx.shadowColor = "rgba(99, 102, 241, 0.15)";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(30, 30, 540, 740, 24);
        ctx.fill();
        ctx.stroke();

        // Reset shadow for text drawing
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;

        // 4. Branding
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 32px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SwiftPay", 300, 100);

        ctx.fillStyle = "#94a3b8"; // slate-400
        ctx.font = "14px sans-serif";
        ctx.fillText("Official Settlement Receipt", 300, 128);

        // Simple divider
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.beginPath();
        ctx.moveTo(60, 165);
        ctx.lineTo(540, 165);
        ctx.stroke();

        // 5. Draw visual direction icon badge
        const icX = 300;
        const icY = 220;
        ctx.beginPath();
        ctx.arc(icX, icY, 26, 0, 2 * Math.PI);
        ctx.fillStyle = "rgba(239, 68, 68, 0.12)";
        ctx.fill();
        ctx.strokeStyle = "rgba(239, 68, 68, 0.3)";
        ctx.stroke();
        // Arrow vector
        ctx.strokeStyle = "#f87171";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(icX - 6, icY + 6);
        ctx.lineTo(icX + 6, icY - 6);
        ctx.moveTo(icX, icY - 6);
        ctx.lineTo(icX + 6, icY - 6);
        ctx.lineTo(icX + 6, icY);
        ctx.stroke();

        // 6. Big Bold Transaction Amount
        const sym = getCurrencySymbol(successTx.currency);
        const mainAmountStr = `-${sym}${successTx.amount.toLocaleString()} ${successTx.currency}`;
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 40px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(mainAmountStr, 300, 300);

        // Conversion line if applicable
        if (successTx.currency !== successTx.convertedCurrency) {
          const convSym = getCurrencySymbol(successTx.convertedCurrency);
          const convText = `≈ ${convSym}${successTx.convertedAmount.toLocaleString()} ${successTx.convertedCurrency}`;
          ctx.fillStyle = "#818cf8";
          ctx.font = "bold 16px monospace";
          ctx.fillText(convText, 300, 335);
        }

        // 7. Data rows separator
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.beginPath();
        ctx.moveTo(60, 365);
        ctx.lineTo(540, 365);
        ctx.stroke();

        // Row drawing helper
        const drawTextRow = (lbl: string, val: string, yPos: number, isMonospaced: boolean = false) => {
          ctx.fillStyle = "#94a3b8"; // slate-400
          ctx.font = "14px sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(lbl, 60, yPos);

          ctx.fillStyle = "#ffffff";
          ctx.font = isMonospaced ? "bold 14px monospace" : "bold 14px sans-serif";
          ctx.textAlign = "right";
          ctx.fillText(val, 540, yPos);
        };

        // Populate row parameters dynamically
        drawTextRow("Transaction Status", "COMPLETED", 410, true);
        drawTextRow("Reference ID", successTx.reference, 455, true);
        drawTextRow("Timestamp", new Date().toLocaleString(), 500);
        drawTextRow("Activity Type", "SEND", 545);
        
        drawTextRow("Recipient", successTx.recipient, 590);

        let lastY = 590;
        if (successTx.bankName) {
          lastY += 45;
          drawTextRow("Bank Name", successTx.bankName, lastY);
        }
        if (successTx.accountNumber) {
          lastY += 45;
          drawTextRow("Account Number", successTx.accountNumber, lastY, true);
        }

        lastY += 45;
        drawTextRow("Settlement Network Fee", `${sym}${successTx.fee.toLocaleString()} ${successTx.currency}`, lastY);

        // 8. Footer trust parameters
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.beginPath();
        ctx.moveTo(60, 710);
        ctx.lineTo(540, 710);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.font = "11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Insured up to $250,000 via SwiftPay clearing partners.", 300, 735);
        ctx.fillText("Receipt verification ID guaranteed under institutional guidelines.", 300, 752);

        // Create blob download
        canvas.toBlob((blob) => {
          if (!blob) {
            showToast("Generation failed. Please try again.");
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `SwiftPay_Receipt_${successTx.reference}.png`;
          a.click();
          URL.revokeObjectURL(url);
          showToast("Receipt downloaded successfully!");
        }, "image/png");

      } catch (err) {
        console.error(err);
        showToast("Error drawing receipt file.");
      }
    };

    const handleShareReceipt = async () => {
      const symbol = getCurrencySymbol(successTx.currency);
      const convertedInfo = successTx.currency !== successTx.convertedCurrency 
        ? `\nConverted Value: ${getCurrencySymbol(successTx.convertedCurrency)}${successTx.convertedAmount.toLocaleString()} ${successTx.convertedCurrency}` 
        : "";
      const bankInfo = successTx.bankName ? `\nBank: ${successTx.bankName}` : "";
      const accountInfo = successTx.accountNumber ? `\nAccount: ${successTx.accountNumber}` : "";

      const shareText = `SwiftPay Transaction Receipt Summary:
----------------------------------
Status: COMPLETED
Amount: -${symbol}${successTx.amount.toLocaleString()} ${successTx.currency}${convertedInfo}
Reference: ${successTx.reference}
Type: SEND
Date: ${new Date().toLocaleString()}${bankInfo}${accountInfo}
----------------------------------
Powered by SwiftPay. Secure Global Transfers.`;

      // Try native share API first
      if (navigator.share) {
        try {
          await navigator.share({
            title: `SwiftPay Transaction Receipt - Ref: ${successTx.reference}`,
            text: shareText
          });
          showToast("Receipt shared successfully!");
          return;
        } catch (err) {
          console.log("Web Share API error or dismissed:", err);
        }
      }

      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        showToast("Statement copied to clipboard!");
        setTimeout(() => setCopied(false), 3000);
      } catch (err) {
        showToast("Clipboard write permission blocked.");
      }
    };

    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-[0px_8px_30px_rgba(26,26,78,0.12)] border border-slate-100 text-center space-y-6 animate-fade-in relative" id="send-money-success-card">
        {toastMsg && (
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-900 border border-indigo-500/30 text-white text-[11px] font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 animate-fade-in z-50 shrink-0 whitespace-nowrap">
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold font-display text-deep-indigo">Transfer Initiated!</h2>
          <p className="text-slate-500 text-sm">
            Your cross-border payment is processed through SwiftPay high-velocity rails.
          </p>
        </div>

        {/* Receipt Container */}
        <div className="bg-slate-50 p-6 rounded-xl text-left space-y-3.5 border border-slate-100 font-sans">
          <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-3">
            <span className="text-slate-500 font-medium">Recipient Name</span>
            <span className="font-semibold text-deep-indigo">{successTx.recipient}</span>
          </div>
          <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-3">
            <span className="text-slate-500 font-medium">Bank & Account</span>
            <span className="font-semibold text-deep-indigo text-right">{successTx.bankName}<br/><span className="text-xs text-slate-400 font-mono">{successTx.accountNumber}</span></span>
          </div>
          <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-3">
            <span className="text-slate-500 font-medium">Sent Amount</span>
            <span className="font-semibold text-deep-indigo">{getCurrencySymbol(successTx.currency)}{successTx.amount.toLocaleString()} {successTx.currency}</span>
          </div>
          <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-3">
            <span className="text-slate-500 font-medium">Recipient Receives</span>
            <span className="font-bold text-swift-green">{getCurrencySymbol(successTx.convertedCurrency)}{successTx.convertedAmount.toLocaleString()} {successTx.convertedCurrency}</span>
          </div>
          <div className="flex justify-between items-center text-sm border-b border-slate-200/60 pb-3">
            <span className="text-slate-500 font-medium">Guaranteed FX Rate</span>
            <span className="font-semibold text-deep-indigo font-mono">1 {successTx.currency} = {getCurrencySymbol(successTx.convertedCurrency)}{exchangeRate} {successTx.convertedCurrency}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Processing Speed</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Under 2 mins</span>
            </span>
          </div>
        </div>

        {/* Download & Share Actions */}
        <div className="grid grid-cols-2 gap-4 pt-1">
          <button 
            onClick={handleDownloadReceiptImage}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-600/10"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>
          <button 
            onClick={handleShareReceipt}
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-deep-indigo font-bold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        <div className="flex gap-4 pt-2 border-t border-slate-100">
          <button 
            onClick={handleReset}
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-deep-indigo font-semibold py-4 rounded-xl transition cursor-pointer text-sm"
          >
            Send Another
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
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="send-money-screen">
      
      {/* Left side: Form Input (7 of 12) */}
      <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white p-6 md:p-8 rounded-2xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 space-y-6" id="send-money-form">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold font-display text-deep-indigo">Cross-Border Transfer</h2>
          <p className="text-slate-400 text-xs">Send money instantly from your global wallet directly into local bank accounts.</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs font-semibold border border-red-100">
            {errorMsg}
          </div>
        )}

        {/* Visible labels are mandatory */}
        <div className="space-y-4">
          
          {/* Recipient Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="recipient-name">
              Recipient Full Name
            </label>
            <input 
              id="recipient-name"
              type="text"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. Chidi Okafor"
              className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-medium focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Source Currency */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="source-currency">
                Source Wallet
              </label>
              <select
                id="source-currency"
                value={sourceCurrency}
                onChange={(e) => {
                  setSourceCurrency(e.target.value);
                  if (e.target.value === "NGN") setTargetCurrency("USD");
                  else setTargetCurrency("NGN");
                }}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-semibold focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
              >
                <option value="USD">USD - Global Wallet</option>
                <option value="GBP">GBP - UK Wallet</option>
                <option value="EUR">EUR - Europe Wallet</option>
                <option value="NGN">NGN - Nigerian Wallet</option>
              </select>
            </div>

            {/* Target Currency */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="target-currency">
                Destination Currency
              </label>
              <select
                id="target-currency"
                value={targetCurrency}
                onChange={(e) => setTargetCurrency(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-semibold focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
              >
                <option value="NGN">NGN - Nigerian Naira</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>
          </div>

          {/* Conditional Routing for NGN Transfer */}
          {targetCurrency === "NGN" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in" id="ngn-bank-details">
              {/* Select Bank */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="bank-selector">
                  Nigerian Bank Name
                </label>
                <select
                  id="bank-selector"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-medium focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
                >
                  {NIGERIAN_BANKS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Account Number */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="account-num">
                  NUBAN Account Number (10 digits)
                </label>
                <input 
                  id="account-num"
                  type="text"
                  required
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 0123456789"
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-mono font-medium focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm tracking-widest"
                />
              </div>
            </div>
          )}

          {/* Currency Input (Dedicated component with prefix symbol in large font weight) */}
          <div className="flex flex-col gap-1.5" id="currency-input-component">
            <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="send-amount">
              Amount to Transfer
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 font-display font-extrabold text-2xl text-deep-indigo">
                {getCurrencySymbol(sourceCurrency)}
              </span>
              <input 
                id="send-amount"
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-11 pr-16 py-4 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-display font-semibold text-xl focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all"
              />
              <span className="absolute right-4 font-bold text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                {sourceCurrency}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="category-select">
                Transfer Purpose
              </label>
              <select
                id="category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-medium focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Note */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-deep-indigo/70" htmlFor="transfer-note">
                Reference / Note (Optional)
              </label>
              <input 
                id="transfer-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="School fees, Family support..."
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-deep-indigo font-medium focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white transition-all text-sm"
              />
            </div>
          </div>

        </div>

        {/* Action triggers: primary button, height 56px, Swift Green background, Deep Indigo text */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[56px] bg-swift-green hover:bg-swift-green/90 text-deep-indigo font-extrabold rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-md text-sm md:text-base uppercase tracking-wider disabled:opacity-50"
          id="initiate-transfer-button"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-deep-indigo border-t-transparent rounded-full animate-spin"></div>
              <span>Processing...</span>
            </div>
          ) : (
            <>
              <span>Send Money Instantly</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>

      {/* Right side: Summary & Speed Estimator (5 of 12) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Instant Conversion preview */}
        <div className="bg-white p-6 rounded-2xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 space-y-4">
          <h3 className="font-display font-semibold text-lg text-deep-indigo">Execution Summary</h3>
          
          <div className="space-y-3.5 text-sm font-medium text-slate-500">
            <div className="flex justify-between">
              <span>Transfer amount</span>
              <span className="text-deep-indigo font-semibold">{amount ? `${getCurrencySymbol(sourceCurrency)}${parseFloat(amount).toLocaleString()} ${sourceCurrency}` : "--"}</span>
            </div>
            
            <div className="flex justify-between">
              <span>Conversion exchange rate</span>
              <span className="text-deep-indigo font-semibold font-mono">1 {sourceCurrency} = {getCurrencySymbol(targetCurrency)}{exchangeRate} {targetCurrency}</span>
            </div>

            <div className="flex justify-between">
              <span>SwiftPay processing fee (1.5%)</span>
              <span className="text-deep-indigo font-semibold">{fee ? `${getCurrencySymbol(sourceCurrency)}${fee.toLocaleString()} ${sourceCurrency}` : "--"}</span>
            </div>

            <div className="h-px bg-slate-100 my-2"></div>

            <div className="flex justify-between items-center">
              <span className="text-deep-indigo font-semibold">Total recipient receives</span>
              <span className="text-swift-green text-xl font-bold font-display">
                {convertedAmount ? `${getCurrencySymbol(targetCurrency)}${convertedAmount.toLocaleString()}` : "0.00"} {targetCurrency}
              </span>
            </div>
          </div>
        </div>

        {/* Speed & Reliability Indicator */}
        <div className="bg-gradient-to-br from-deep-indigo to-indigo-950 p-6 rounded-2xl text-white space-y-4 shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-swift-green opacity-10 rounded-full blur-2xl"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-swift-green text-deep-indigo flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm font-display text-swift-green">Velocity Guarantee</h4>
              <p className="text-[10px] text-white/60">Cross-Border Settlement speed</p>
            </div>
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            Due to our synchronized banking rails, Nigerian transfers resolve instantly. Arrives in bank accounts in under <strong>2 minutes</strong>.
          </p>
          <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-xl text-[11px] text-white/90">
            <ShieldCheck className="w-4 h-4 text-swift-green shrink-0" />
            <span>FGN Compliance & NIBSS Instant Payment network licensed.</span>
          </div>
        </div>

        {/* AI Insight Sidebar card */}
        <div className="bg-emerald-50/50 border border-emerald-100 p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>SwiftPay AI Insight</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            "By batching transfers over $500, you save significantly on standard intermediary currency margin indices compared to competitors."
          </p>
          <button 
            onClick={() => onNavigate("ai-advisor")}
            className="text-xs font-bold text-swift-green hover:underline flex items-center gap-1"
          >
            <span>Ask Advisor for custom budgets</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

      </div>

    </div>
  );
}
