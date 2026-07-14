import React, { useState } from "react";
import { 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Plus, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle,
  Trash2,
  X,
  Check,
  CreditCard
} from "lucide-react";
import { CardState, VirtualCard } from "../types";

interface CardManagementProps {
  cardState: CardState;
  onToggleFreeze: () => void;
  onCardStateChange: () => void;
}

export default function CardManagement({ cardState, onToggleFreeze, onCardStateChange }: CardManagementProps) {
  // Extract custom cards array, default to single card list if server hasn't returned cards yet
  const cardsList: VirtualCard[] = cardState.cards || [
    {
      id: "card-1",
      cardNumber: cardState.cardNumber,
      expiryDate: cardState.expiryDate,
      cvv: cardState.cvv,
      cardholderName: cardState.cardholderName,
      label: "Main Business Card",
      cardType: "Visa",
      colorTheme: "indigo",
      isFrozen: cardState.isFrozen,
      limits: {
        dailyLimitUSD: cardState.limits.dailyLimitUSD,
        spentTodayUSD: cardState.limits.spentTodayUSD
      }
    }
  ];

  const [activeCardId, setActiveCardId] = useState<string>(cardsList[0]?.id || "card-1");
  const [revealDetails, setRevealDetails] = useState(false);
  const [updateLimitModal, setUpdateLimitModal] = useState(false);
  const [newCardModal, setNewCardModal] = useState(false);
  
  // New Card form state
  const [newCardLabel, setNewCardLabel] = useState("");
  const [newCardholder, setNewCardholder] = useState("SwiftPay User");
  const [newCardType, setNewCardType] = useState<"Visa" | "Mastercard">("Visa");
  const [newCardColor, setNewCardColor] = useState("indigo");
  const [newCardLimit, setNewCardLimit] = useState("2000");

  // Spending limit form state
  const [newLimit, setNewLimit] = useState("");

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Find the currently active/focused card
  const activeCard = cardsList.find(c => c.id === activeCardId) || cardsList[0] || {
    id: "card-1",
    cardNumber: cardState.cardNumber,
    expiryDate: cardState.expiryDate,
    cvv: cardState.cvv,
    cardholderName: cardState.cardholderName,
    label: "Main Business Card",
    cardType: "Visa",
    colorTheme: "indigo",
    isFrozen: cardState.isFrozen,
    limits: {
      dailyLimitUSD: cardState.limits.dailyLimitUSD,
      spentTodayUSD: cardState.limits.spentTodayUSD
    }
  };

  const formatCardNumber = (num: string) => {
    if (revealDetails) return num;
    return `••••  ••••  ••••  ${num.slice(-4)}`;
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(""), 4000);
  };

  // Card activation actions via api
  const handleToggleFreezeCard = async (cardId: string) => {
    try {
      // If we are freezing the active global card, trigger the default prop handler for standard global tracking
      if (cardId === "card-1") {
        await onToggleFreeze();
        onCardStateChange();
        showSuccess(cardState.isFrozen ? "Card unfrozen successfully!" : "Card frozen successfully!");
        return;
      }

      const res = await fetch("/api/card/toggle-freeze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId })
      });
      const data = await res.json();
      if (data.success) {
        onCardStateChange();
        const cardObj = data.cardState?.cards?.find((c: any) => c.id === cardId);
        showSuccess(cardObj?.isFrozen ? "Card frozen successfully!" : "Card unfrozen successfully!");
      }
    } catch (err) {
      console.error("Error toggling freeze state", err);
      showError("Failed to update freeze status.");
    }
  };

  const handleUpdateLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(newLimit);
    if (isNaN(parsed) || parsed <= 0) {
      showError("Please enter a valid spending limit.");
      return;
    }

    try {
      const res = await fetch("/api/card/update-limit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId: activeCard.id, limit: parsed })
      });
      const data = await res.json();
      if (data.success) {
        onCardStateChange();
        showSuccess("Daily purchase limits updated successfully!");
        setUpdateLimitModal(false);
        setNewLimit("");
      }
    } catch (err) {
      console.error("Error updating limit", err);
      showError("Failed to update daily limits.");
    }
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardLabel.trim() || !newCardholder.trim()) {
      showError("All fields are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/card/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardholderName: newCardholder,
          label: newCardLabel,
          cardType: newCardType,
          colorTheme: newCardColor,
          dailyLimitUSD: parseFloat(newCardLimit) || 2000
        })
      });
      const data = await res.json();
      if (data.success) {
        onCardStateChange();
        setActiveCardId(data.card.id);
        showSuccess(`New ${newCardType} Card "${newCardLabel}" issued successfully!`);
        setNewCardModal(false);
        setNewCardLabel("");
        setNewCardColor("indigo");
        setNewCardLimit("2000");
      } else {
        showError(data.error || "Failed to issue new virtual card.");
      }
    } catch (err) {
      console.error("Error issuing card", err);
      showError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (cardId === "card-1") {
      showError("The Primary virtual card cannot be terminated.");
      return;
    }

    if (!confirm("Are you sure you want to permanently terminate this virtual card? This action cannot be undone.")) {
      return;
    }

    try {
      const res = await fetch("/api/card/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId })
      });
      const data = await res.json();
      if (data.success) {
        onCardStateChange();
        setActiveCardId("card-1");
        showSuccess("Virtual card permanently terminated.");
      }
    } catch (err) {
      console.error("Error deleting card", err);
      showError("Failed to terminate virtual card.");
    }
  };

  // Maps card style theme to CSS class gradients
  const getCardThemeClasses = (color: string) => {
    switch (color) {
      case "indigo":
        return "bg-gradient-to-br from-indigo-600 via-indigo-800 to-indigo-950";
      case "rose":
        return "bg-gradient-to-br from-rose-500 via-pink-700 to-rose-950";
      case "emerald":
        return "bg-gradient-to-br from-emerald-500 via-teal-700 to-emerald-950";
      case "amber":
        return "bg-gradient-to-br from-amber-500 via-yellow-600 to-amber-950";
      case "slate":
        return "bg-gradient-to-br from-slate-600 via-slate-800 to-slate-950";
      default:
        return "bg-gradient-to-br from-indigo-600 via-indigo-800 to-indigo-950";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in" id="card-management-screen">
      
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Virtual Cards Hub</h2>
          <p className="text-slate-300 text-xs">Instantly issue, customize, and manage secure debit cards for global web checkouts.</p>
        </div>
        <button 
          onClick={() => setNewCardModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-3.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto shadow-lg shadow-indigo-600/20"
          id="btn-issue-new-card"
        >
          <Plus className="w-4 h-4" />
          <span>Issue New Card</span>
        </button>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-4 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-4 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Deck of Virtual Cards (Grid or list selector) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-sm font-bold tracking-wider text-indigo-300 uppercase">My Card Deck</h3>
          
          <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1" id="cards-deck-container">
            {cardsList.map((card) => {
              const isActive = card.id === activeCardId;
              return (
                <div 
                  key={card.id}
                  onClick={() => {
                    setActiveCardId(card.id);
                    setRevealDetails(false);
                  }}
                  className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden border ${
                    isActive 
                      ? "border-indigo-500/50 bg-white/10 shadow-[0_0_20px_rgba(99,102,241,0.15)] translate-x-1" 
                      : "border-white/5 bg-white/5 hover:bg-white/8 text-white/90"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-300">
                        {card.cardType} • {card.label}
                      </span>
                      <p className="font-semibold text-sm">{card.cardholderName}</p>
                    </div>
                    {card.isFrozen ? (
                      <span className="bg-red-500/20 border border-red-500/30 text-red-300 font-bold text-[9px] uppercase px-2 py-0.5 rounded-md flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>FROZEN</span>
                      </span>
                    ) : (
                      <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-[9px] uppercase px-2 py-0.5 rounded-md flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>ACTIVE</span>
                      </span>
                    )}
                  </div>

                  {/* Micro Card Representation */}
                  <div className="mt-4 flex justify-between items-center">
                    <div className="font-mono text-xs tracking-wider">
                      {isActive ? formatCardNumber(card.cardNumber) : `••••  ••••  ••••  ${card.cardNumber.slice(-4)}`}
                    </div>
                    <div className={`w-8 h-5 rounded ${getCardThemeClasses(card.colorTheme)} opacity-80`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Active Card Dashboard */}
        <div className="lg:col-span-7 space-y-6">
          <h3 className="text-sm font-bold tracking-wider text-indigo-300 uppercase">Card Controls</h3>
          
          {/* Main Card Graphic representation */}
          <div 
            className={`w-full aspect-[1.58/1] rounded-3xl p-8 text-white flex flex-col justify-between relative overflow-hidden shadow-2xl transition-all duration-300 ${
              getCardThemeClasses(activeCard.colorTheme)
            } ${activeCard.isFrozen ? "opacity-75" : ""}`}
            id="virtual-card-wrapper"
          >
            {/* Frozen Overlay */}
            {activeCard.isFrozen && (
              <div className="absolute inset-0 bg-slate-950/75 flex flex-col items-center justify-center z-10 rounded-3xl animate-fade-in">
                <Lock className="w-12 h-12 text-white mb-2" />
                <span className="font-black text-sm tracking-widest text-white">CARD FROZEN</span>
                <p className="text-[10px] text-slate-300 mt-1">Unfreeze the card under security controls to make online purchases.</p>
              </div>
            )}

            {/* Glowing background highlights */}
            <div className="absolute right-0 top-0 w-44 h-44 bg-indigo-500 opacity-20 rounded-full blur-3xl"></div>

            {/* Card Brand Header */}
            <div className="flex items-center justify-between z-10">
              <div>
                <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">
                  {activeCard.label || "SwiftPay Card"}
                </span>
                <div className="h-6 w-8 bg-amber-500/80 rounded-md mt-2 flex items-center justify-center">
                  <div className="w-6 h-4 border border-white/20 rounded"></div>
                </div>
              </div>
              <div className="text-right">
                <span className="font-display font-black text-xl text-indigo-200 italic">SwiftPay</span>
              </div>
            </div>

            {/* Card Number */}
            <div className="z-10 my-4">
              <span className="text-[10px] text-white/50 uppercase tracking-widest block mb-1">Card Number</span>
              <div className="font-mono text-xl md:text-2xl tracking-widest font-semibold">
                {formatCardNumber(activeCard.cardNumber)}
              </div>
            </div>

            {/* Card Footer Details */}
            <div className="flex justify-between items-end z-10">
              <div>
                <span className="text-[9px] text-white/50 uppercase tracking-widest block">Cardholder</span>
                <span className="font-bold text-sm tracking-wide">{activeCard.cardholderName}</span>
              </div>
              <div className="flex gap-6">
                <div>
                  <span className="text-[9px] text-white/50 uppercase tracking-widest block">Expires</span>
                  <span className="font-bold text-sm font-mono">{activeCard.expiryDate}</span>
                </div>
                <div>
                  <span className="text-[9px] text-white/50 uppercase tracking-widest block">CVV</span>
                  <span className="font-bold text-sm font-mono">{revealDetails ? activeCard.cvv : "•••"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Reveal Toggle */}
          <button
            onClick={() => setRevealDetails(!revealDetails)}
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs py-3.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            id="reveal-details-button"
          >
            {revealDetails ? (
              <>
                <EyeOff className="w-4 h-4 text-white" />
                <span>Hide Secure Details</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-white" />
                <span>Reveal Secure Details</span>
              </>
            )}
          </button>

          {/* Card Management Controls Panel */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-6">
            <h3 className="font-display font-semibold text-lg text-white">Security & Operational Controls</h3>
            
            <div className="divide-y divide-white/5">
              
              {/* Freeze / Unfreeze Action */}
              <div className="py-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-white">Temporary Freeze</h4>
                  <p className="text-slate-300 text-xs">Instantly freeze this virtual card to decline any new authorizations.</p>
                </div>
                <button 
                  onClick={() => handleToggleFreezeCard(activeCard.id)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                    activeCard.isFrozen 
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/35" 
                      : "bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/35"
                  }`}
                  id="freeze-toggle-button"
                >
                  {activeCard.isFrozen ? (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>Unfreeze Card</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Freeze Card</span>
                    </>
                  )}
                </button>
              </div>

              {/* Update Spending Limits */}
              <div className="py-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-white">Spending Limits</h4>
                  <p className="text-slate-300 text-xs">Adjust your card's daily maximum purchase limit.</p>
                </div>
                <button 
                  onClick={() => {
                    setNewLimit(activeCard.limits.dailyLimitUSD.toString());
                    setUpdateLimitModal(true);
                  }}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  Change Limit
                </button>
              </div>

              {/* ONLINE VERIFICATION PLUG */}
              <div className="py-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-white">3D Secure OTP Protection</h4>
                  <p className="text-slate-300 text-xs">Force multi-factor verification on digital terminal checkouts.</p>
                </div>
                <span className="bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-bold text-[10px] uppercase px-2.5 py-1 rounded-full">
                  ACTIVE
                </span>
              </div>

              {/* Terminate Virtual Card (Do not show for the primary card-1) */}
              {activeCard.id !== "card-1" && (
                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="font-semibold text-sm text-red-300">Terminate Virtual Card</h4>
                    <p className="text-slate-400 text-xs">Permanently delete this card number. This action is instantaneous and irreversible.</p>
                  </div>
                  <button 
                    onClick={() => handleDeleteCard(activeCard.id)}
                    className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-red-300 font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Terminate</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Spend Limits Info Display */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-4">
            <h3 className="font-display font-semibold text-lg text-white">Limit Metrics</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-semibold text-slate-300">
                <span>Daily Transaction Spending Limit</span>
                <span className="text-white">${activeCard.limits.spentTodayUSD.toFixed(2)} spent / ${activeCard.limits.dailyLimitUSD.toLocaleString()} limit</span>
              </div>
              <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((activeCard.limits.spentTodayUSD / activeCard.limits.dailyLimitUSD) * 100, 100)}%` }}
                ></div>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300 text-[11px] font-medium pt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Card limit resets daily at 00:00 UTC.</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Spending Limits Modal */}
      {updateLimitModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <form onSubmit={handleUpdateLimit} className="bg-slate-900/95 p-6 rounded-3xl max-w-md w-full shadow-2xl space-y-5 border border-white/20 animate-fade-in">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-display font-bold text-lg text-white">Adjust Card Limit</h4>
                <p className="text-slate-300 text-xs">Set a daily ceiling for secure spending on "{activeCard.label}".</p>
              </div>
              <button 
                type="button" 
                onClick={() => setUpdateLimitModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-indigo-300" htmlFor="new-card-limit">
                New Daily Limit (USD)
              </label>
              <div className="relative flex items-center">
                <DollarSign className="absolute left-3.5 text-indigo-300 w-4 h-4" />
                <input 
                  id="new-card-limit"
                  type="number"
                  required
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white font-bold focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition-all text-sm"
                  placeholder="e.g. 5000"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                type="button"
                onClick={() => setUpdateLimitModal(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer"
              >
                Save Limit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Issue New Card Modal */}
      {newCardModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreateCard} className="bg-slate-900/95 p-6 rounded-3xl max-w-md w-full shadow-2xl space-y-5 border border-white/20 animate-fade-in">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-display font-bold text-lg text-white">Issue New Virtual Card</h4>
                <p className="text-slate-300 text-xs">Instantly generate a secure Visa or Mastercard virtual card.</p>
              </div>
              <button 
                type="button" 
                onClick={() => setNewCardModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Cardholder Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-300" htmlFor="new-cardholder">
                  Cardholder Name
                </label>
                <input 
                  id="new-cardholder"
                  type="text"
                  required
                  value={newCardholder}
                  onChange={(e) => setNewCardholder(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white focus:outline-none focus:border-indigo-500 transition-all text-sm"
                  placeholder="SwiftPay User"
                />
              </div>

              {/* Card Purpose / Label */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-300" htmlFor="new-card-label">
                  Card Purpose / Label
                </label>
                <input 
                  id="new-card-label"
                  type="text"
                  required
                  value={newCardLabel}
                  onChange={(e) => setNewCardLabel(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white focus:outline-none focus:border-indigo-500 transition-all text-sm"
                  placeholder="e.g. SaaS Ads, Marketing, NGN Utility"
                />
              </div>

              {/* Card Type Brand Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                  Card Network Brand
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewCardType("Visa")}
                    className={`py-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
                      newCardType === "Visa"
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/10"
                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Visa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewCardType("Mastercard")}
                    className={`py-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
                      newCardType === "Mastercard"
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/10"
                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Mastercard</span>
                  </button>
                </div>
              </div>

              {/* Color/Theme Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                  Card Premium Aesthetic Theme
                </label>
                <div className="flex gap-3 justify-between pt-1">
                  {[
                    { key: "indigo", name: "Royal", bg: "bg-indigo-600" },
                    { key: "rose", name: "Rose", bg: "bg-rose-500" },
                    { key: "emerald", name: "Emerald", bg: "bg-emerald-500" },
                    { key: "amber", name: "Gold", bg: "bg-amber-500" },
                    { key: "slate", name: "Midnight", bg: "bg-slate-600" }
                  ].map((color) => (
                    <button
                      key={color.key}
                      type="button"
                      onClick={() => setNewCardColor(color.key)}
                      title={color.name}
                      className={`w-9 h-9 rounded-full ${color.bg} transition-all duration-150 flex items-center justify-center relative cursor-pointer hover:scale-105 ${
                        newCardColor === color.key ? "ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-105" : "opacity-75"
                      }`}
                    >
                      {newCardColor === color.key && <Check className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spending Limit */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-300" htmlFor="new-card-limit-val">
                  Initial Daily Spending Limit (USD)
                </label>
                <div className="relative flex items-center">
                  <DollarSign className="absolute left-3.5 text-indigo-300 w-4 h-4" />
                  <input 
                    id="new-card-limit-val"
                    type="number"
                    required
                    value={newCardLimit}
                    onChange={(e) => setNewCardLimit(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white focus:outline-none focus:border-indigo-500 transition-all text-sm font-bold"
                    placeholder="2000"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-3">
              <button 
                type="button"
                onClick={() => setNewCardModal(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Issuing..." : "Issue Card"}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
