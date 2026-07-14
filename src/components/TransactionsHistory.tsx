import React, { useState } from "react";
import { 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  FileText, 
  Download, 
  X,
  Calendar,
  Share2,
  Copy,
  Check
} from "lucide-react";
import { Transaction } from "../types";

interface TransactionsHistoryProps {
  transactions: Transaction[];
}

const CATEGORIES = ["All", "Family", "Business", "Utilities", "Savings", "Education", "Investment"];
const TYPES = ["All", "send", "receive", "convert"];

export default function TransactionsHistory({ transactions }: TransactionsHistoryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  // Filter logic
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = 
      tx.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.bankName && tx.bankName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || tx.category === selectedCategory;
    const matchesType = selectedType === "All" || tx.type === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  const getCurrencySymbol = (curr: string) => {
    switch (curr) {
      case "USD": return "$";
      case "NGN": return "₦";
      case "GBP": return "£";
      case "EUR": return "€";
      default: return "";
    }
  };

  const [toastMsg, setToastMsg] = useState("");
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg("");
    }, 3000);
  };

  const handleDownloadReceiptImage = (tx: Transaction) => {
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
      if (tx.type === "send") {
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
      } else if (tx.type === "receive") {
        ctx.fillStyle = "rgba(16, 185, 129, 0.12)";
        ctx.fill();
        ctx.strokeStyle = "rgba(16, 185, 129, 0.3)";
        ctx.stroke();
        // Arrow vector
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(icX + 6, icY - 6);
        ctx.lineTo(icX - 6, icY + 6);
        ctx.moveTo(icX, icY + 6);
        ctx.lineTo(icX - 6, icY + 6);
        ctx.lineTo(icX - 6, icY);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(99, 102, 241, 0.12)";
        ctx.fill();
        ctx.strokeStyle = "rgba(99, 102, 241, 0.3)";
        ctx.stroke();
        // Refresh cycle vector
        ctx.strokeStyle = "#818cf8";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.arc(icX, icY, 8, 0, Math.PI * 1.5);
        ctx.stroke();
      }

      // 6. Big Bold Transaction Amount
      const sym = getCurrencySymbol(tx.currency);
      const mainAmountStr = `${tx.type === "send" ? "-" : tx.type === "receive" ? "+" : ""}${sym}${tx.amount.toLocaleString()} ${tx.currency}`;
      ctx.fillStyle = tx.type === "receive" ? "#34d399" : "#ffffff";
      ctx.font = "bold 40px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(mainAmountStr, 300, 300);

      // Conversion line if applicable
      if (tx.currency !== tx.convertedCurrency) {
        const convSym = getCurrencySymbol(tx.convertedCurrency);
        const convText = `≈ ${convSym}${tx.convertedAmount.toLocaleString()} ${tx.convertedCurrency}`;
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
      drawTextRow("Transaction Status", tx.status.toUpperCase(), 410, true);
      drawTextRow("Reference ID", tx.reference, 455, true);
      drawTextRow("Timestamp", new Date(tx.timestamp).toLocaleString(), 500);
      drawTextRow("Activity Type", tx.type.toUpperCase(), 545);
      
      const partyLbl = tx.type === "send" ? "Recipient" : tx.type === "receive" ? "Sender" : "Target Account";
      const partyVal = tx.type === "send" ? tx.recipient : tx.type === "receive" ? tx.sender : `Converted Currency`;
      drawTextRow(partyLbl, partyVal, 590);

      let lastY = 590;
      if (tx.bankName) {
        lastY += 45;
        drawTextRow("Bank Name", tx.bankName, lastY);
      }
      if (tx.accountNumber) {
        lastY += 45;
        drawTextRow("Account Number", tx.accountNumber, lastY, true);
      }

      lastY += 45;
      drawTextRow("Settlement Network Fee", `${sym}${tx.fee.toLocaleString()} ${tx.currency}`, lastY);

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
        a.download = `SwiftPay_Receipt_${tx.reference}.png`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Receipt downloaded successfully!");
      }, "image/png");

    } catch (err) {
      console.error(err);
      showToast("Error drawing receipt file.");
    }
  };

  const handleShareReceipt = async (tx: Transaction) => {
    const symbol = getCurrencySymbol(tx.currency);
    const convertedInfo = tx.currency !== tx.convertedCurrency 
      ? `\nConverted Value: ${getCurrencySymbol(tx.convertedCurrency)}${tx.convertedAmount.toLocaleString()} ${tx.convertedCurrency}` 
      : "";
    const bankInfo = tx.bankName ? `\nBank: ${tx.bankName}` : "";
    const accountInfo = tx.accountNumber ? `\nAccount: ${tx.accountNumber}` : "";

    const shareText = `SwiftPay Transaction Receipt Summary:
----------------------------------
Status: ${tx.status.toUpperCase()}
Amount: ${tx.type === "send" ? "-" : tx.type === "receive" ? "+" : ""}${symbol}${tx.amount.toLocaleString()} ${tx.currency}${convertedInfo}
Reference: ${tx.reference}
Type: ${tx.type.toUpperCase()}
Date: ${new Date(tx.timestamp).toLocaleString()}${bankInfo}${accountInfo}
----------------------------------
Powered by SwiftPay. Secure Global Transfers.`;

    // Try native share API first
    if (navigator.share) {
      try {
        await navigator.share({
          title: `SwiftPay Transaction Receipt - Ref: ${tx.reference}`,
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
      setCopiedTxId(tx.id);
      showToast("Statement copied to clipboard!");
      setTimeout(() => setCopiedTxId(null), 3000);
    } catch (err) {
      showToast("Clipboard write permission blocked.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in" id="transactions-log-screen">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold font-display text-deep-indigo">Transaction Statement</h2>
        <p className="text-slate-400 text-xs">Verify, search, and download receipts for all financial movements.</p>
      </div>

      {/* Filter / Search Bar Row */}
      <div className="bg-white p-4 rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text"
            placeholder="Search recipient, bank, reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50/50 text-deep-indigo focus:outline-none focus:border-deep-indigo focus:border-2 focus:bg-white text-xs font-medium transition-all"
          />
        </div>

        {/* Category & Type Selectors */}
        <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
          {/* Type Select */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 mr-1 hidden sm:inline">Type</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-deep-indigo text-xs font-semibold focus:outline-none"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>{t === "All" ? "All Types" : t.toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* Category Select */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 mr-1 hidden sm:inline">Category</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-deep-indigo text-xs font-semibold focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c === "All" ? "All Categories" : c}</option>
              ))}
            </select>
          </div>

          {/* Quick Clear */}
          {(searchTerm || selectedCategory !== "All" || selectedType !== "All") && (
            <button 
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
                setSelectedType("All");
              }}
              className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table Grid Container */}
      <div className="bg-white rounded-xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="font-semibold text-sm">No transactions match your search parameters.</p>
            <p className="text-xs">Try adjusting your filters or search keywords.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-4 pl-6">Activity / Purpose</th>
                  <th className="p-4">Reference ID</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4 pr-6 text-center">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/40 transition">
                    {/* Activity */}
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          tx.type === "send" ? "bg-red-50 text-red-600" :
                          tx.type === "receive" ? "bg-emerald-50 text-emerald-600" :
                          "bg-indigo-50 text-indigo-600"
                        }`}>
                          {tx.type === "send" ? <ArrowUpRight className="w-4.5 h-4.5" /> :
                           tx.type === "receive" ? <ArrowDownLeft className="w-4.5 h-4.5" /> :
                           <RefreshCw className="w-4.5 h-4.5" />}
                        </div>
                        <div>
                          <div className="font-semibold text-deep-indigo text-xs md:text-sm">
                            {tx.type === "send" ? `Send to ${tx.recipient}` :
                             tx.type === "receive" ? `Receive from ${tx.sender}` :
                             `Converted to ${tx.convertedCurrency}`}
                          </div>
                          <span className="text-[11px] text-slate-400">{new Date(tx.timestamp).toLocaleDateString()} at {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </td>

                    {/* Reference */}
                    <td className="p-4 text-xs font-mono text-slate-500 font-medium">
                      {tx.reference}
                    </td>

                    {/* Category */}
                    <td className="p-4">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-semibold">
                        {tx.category}
                      </span>
                    </td>

                    {/* Status Pill - low opacity background tint of status with high contrast text */}
                    <td className="p-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        tx.status === "completed" ? "bg-emerald-100 text-emerald-800" :
                        tx.status === "pending" ? "bg-amber-100 text-amber-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {tx.status}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="p-4 text-right">
                      <div className={`font-semibold font-display text-xs md:text-sm ${
                        tx.type === "send" ? "text-slate-800" :
                        tx.type === "receive" ? "text-emerald-600" :
                        "text-slate-800"
                      }`}>
                        {tx.type === "send" ? "-" : tx.type === "receive" ? "+" : ""}
                        {tx.amount.toLocaleString()} <span className="text-[10px] font-bold">{tx.currency}</span>
                      </div>
                      {tx.currency !== tx.convertedCurrency && (
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          ≈ {tx.convertedAmount.toLocaleString()} {tx.convertedCurrency}
                        </div>
                      )}
                    </td>

                    {/* Receipt CTA */}
                    <td className="p-4 pr-6 text-center">
                      <button 
                        onClick={() => setActiveReceipt(tx)}
                        className="text-slate-400 hover:text-deep-indigo p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer inline-flex"
                        title="View Detailed Receipt"
                      >
                        <FileText className="w-4.5 h-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detailed Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-slate-100 space-y-6 animate-fade-in relative">
            <button 
              onClick={() => setActiveReceipt(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Header */}
            <div className="text-center space-y-1 pb-4 border-b border-slate-100">
              <span className="font-display font-black text-xl text-deep-indigo tracking-tight">SwiftPay</span>
              <p className="text-xs text-slate-400 font-medium">Official Transaction Settlement Receipt</p>
            </div>

            {/* Receipt Parameters */}
            <div className="space-y-3 text-sm font-medium text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction Status</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {activeReceipt.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Reference ID</span>
                <span className="font-mono text-xs text-deep-indigo font-bold">{activeReceipt.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Timestamp</span>
                <span className="text-deep-indigo font-semibold">{new Date(activeReceipt.timestamp).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Activity Type</span>
                <span className="text-deep-indigo font-semibold uppercase text-xs">{activeReceipt.type}</span>
              </div>
              
              <div className="h-px bg-slate-100 my-2"></div>
              
              <div className="flex justify-between">
                <span className="text-slate-400">Recipient / Party</span>
                <span className="text-deep-indigo font-bold text-right">
                  {activeReceipt.recipient}
                  {activeReceipt.bankName && <span className="block text-[11px] text-slate-400 font-medium font-sans">{activeReceipt.bankName}</span>}
                  {activeReceipt.accountNumber && <span className="block text-[10px] text-slate-400 font-mono font-medium">{activeReceipt.accountNumber}</span>}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-400">Sent Amount</span>
                <span className="text-deep-indigo font-semibold">{getCurrencySymbol(activeReceipt.currency)}{activeReceipt.amount.toLocaleString()} {activeReceipt.currency}</span>
              </div>

              {activeReceipt.currency !== activeReceipt.convertedCurrency && (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Conversion Rate</span>
                    <span className="text-deep-indigo font-semibold font-mono">1 {activeReceipt.currency} = {getCurrencySymbol(activeReceipt.convertedCurrency)}{activeReceipt.rate} {activeReceipt.convertedCurrency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Settled Amount</span>
                    <span className="text-swift-green font-bold">{getCurrencySymbol(activeReceipt.convertedCurrency)}{activeReceipt.convertedAmount.toLocaleString()} {activeReceipt.convertedCurrency}</span>
                  </div>
                </>
              )}

              <div className="flex justify-between">
                <span className="text-slate-400">Regulatory Settlement Fee</span>
                <span className="text-deep-indigo font-semibold">{getCurrencySymbol(activeReceipt.currency)}{activeReceipt.fee.toLocaleString()} {activeReceipt.currency}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2 relative">
              {/* Quick Toast feedback within the modal */}
              {toastMsg && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-indigo-900 border border-indigo-500/30 text-white text-[11px] font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 animate-fade-in z-50 shrink-0 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{toastMsg}</span>
                </div>
              )}

              <button 
                onClick={() => handleDownloadReceiptImage(activeReceipt)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                <Download className="w-4 h-4" />
                <span>Save Image Receipt</span>
              </button>
              <button 
                onClick={() => handleShareReceipt(activeReceipt)}
                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedTxId === activeReceipt.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Share Receipt</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
