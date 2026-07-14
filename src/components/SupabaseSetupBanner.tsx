import React, { useState } from "react";
import { Database, Copy, Check, RefreshCw, ChevronDown, ChevronUp, AlertCircle, Server } from "lucide-react";
import { motion } from "motion/react";

interface SupabaseSetupBannerProps {
  dbStatus: {
    connected: boolean;
    initialized: boolean;
    supabaseUrl: string;
    sql: string;
  };
  onRefresh: () => void;
}

export default function SupabaseSetupBanner({ dbStatus, onRefresh }: SupabaseSetupBannerProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(dbStatus.sql);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text", err);
    }
  };

  const handleRefreshClick = () => {
    setIsChecking(true);
    onRefresh();
    setTimeout(() => setIsChecking(false), 800);
  };

  // If connected and initialized, we don't need a large setup banner
  if (dbStatus.connected && dbStatus.initialized) {
    return null;
  }

  return (
    <div className="mb-8 rounded-2xl overflow-hidden border border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-amber-600/5 shadow-lg relative" id="supabase-setup-banner">
      <div className="absolute top-0 right-0 p-6 pointer-events-none opacity-10">
        <Database className="w-48 h-48 text-amber-500" />
      </div>

      <div className="p-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/25">
              {dbStatus.connected ? <Database className="w-5.5 h-5.5" /> : <AlertCircle className="w-5.5 h-5.5" />}
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                {dbStatus.connected ? "Supabase Database Connected!" : "Supabase Offline Fallback Active"}
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                  dbStatus.connected ? "bg-amber-500/20 text-amber-300" : "bg-red-500/20 text-red-300"
                }`}>
                  {dbStatus.connected ? "Schema Missing" : "Disconnected"}
                </span>
              </h3>
              <p className="text-slate-400 text-xs mt-1 max-w-2xl leading-relaxed">
                {dbStatus.connected 
                  ? "SwiftPay successfully connected to your Supabase instance, but the required tables do not exist yet. Run the SQL schema script in your Supabase SQL Editor to enable persistent cloud database storage."
                  : "We couldn't connect to your Supabase database. Falling back to secure in-memory local storage. Define your credentials in Settings > Secrets to activate real-time synchronization."}
              </p>
              {dbStatus.connected && (
                <div className="flex items-center gap-1.5 mt-2.5 font-mono text-[10px] text-amber-400/80">
                  <Server className="w-3.5 h-3.5" />
                  <span>Host: {dbStatus.supabaseUrl}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {dbStatus.connected && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white/90 text-xs font-semibold px-4 py-2.5 rounded-xl transition duration-150 border border-white/10"
              >
                <span>{isExpanded ? "Hide SQL" : "Show SQL Script"}</span>
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}

            <button
              onClick={handleRefreshClick}
              disabled={isChecking}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white/90 text-xs font-semibold px-4 py-2.5 rounded-xl transition duration-150 border border-white/10"
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? "animate-spin text-amber-400" : ""}`} />
              <span>Verify Tables</span>
            </button>
          </div>
        </div>

        {/* Collapsible SQL Script Area */}
        {isExpanded && dbStatus.connected && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.2 }}
            className="mt-6 border-t border-amber-500/10 pt-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-display font-semibold text-amber-300 flex items-center gap-2">
                <span>SQL Query to run in Supabase Editor</span>
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold px-3.5 py-2 rounded-lg transition duration-150 border border-amber-500/30 cursor-pointer"
              >
                {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{isCopied ? "Copied SQL!" : "Copy SQL Script"}</span>
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-black/40 border border-white/5 max-h-80 overflow-y-auto">
              <pre className="p-4 font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto text-left select-text">
                <code>{dbStatus.sql}</code>
              </pre>
            </div>

            <div className="text-[11px] text-slate-400 flex items-start gap-2 bg-white/5 p-3.5 rounded-xl border border-white/5">
              <span className="text-amber-400 font-bold shrink-0">Step-by-step:</span>
              <ol className="list-decimal pl-4 space-y-1 text-left">
                <li>Go to your <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Supabase Dashboard</a>.</li>
                <li>Select this project and click on the <strong>SQL Editor</strong> tab in the left sidebar.</li>
                <li>Click <strong>New Query</strong>, paste this entire copied script, and click <strong>Run</strong>.</li>
                <li>Once successful, click the <strong>Verify Tables</strong> button above to activate secure, live cloud storage sync!</li>
              </ol>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
