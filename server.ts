import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
const PORT = 3000;

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "https://edwbupvpnyjuavxfwnlz.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkd2J1cHZwbnlqdWF2eGZ3bmx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4Mzk2MjkwMCwiZXhwIjoyMDk5NTM4OTAwfQ.AJ-FLbHi9hBKEBZ2Tp2SWnXGeHuWFSOp-j-J1Z32JjI";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let useSupabase = false;
let isDbInitialized = false;

async function testSupabaseConnection() {
  try {
    const { data, error } = await supabase.from("card_state").select("*").limit(1);
    if (error) {
      if (error.code === "42P01") { // Table does not exist
        console.log("Supabase connected but card_state table is not initialized.");
        useSupabase = true;
        isDbInitialized = false;
      } else {
        console.error("Supabase API error:", error);
        useSupabase = false;
        isDbInitialized = false;
      }
    } else {
      console.log("Supabase connected and database tables verified.");
      useSupabase = true;
      isDbInitialized = true;
    }
  } catch (err) {
    console.error("Failed to establish connection to Supabase:", err);
    useSupabase = false;
    isDbInitialized = false;
  }
}

// Initial connection test
testSupabaseConnection();

app.use(express.json());

// In-memory state for mock banking transactions
interface Transaction {
  id: string;
  sender: string;
  recipient: string;
  bankName?: string;
  accountNumber?: string;
  amount: number;
  currency: string;
  convertedAmount: number;
  convertedCurrency: string;
  rate: number;
  fee: number;
  type: "send" | "receive" | "convert";
  status: "completed" | "pending" | "failed";
  timestamp: string;
  reference: string;
  category: "Business" | "Family" | "Utilities" | "Savings" | "Education" | "Investment";
}

let transactions: Transaction[] = [
  {
    id: "tx-101",
    sender: "You",
    recipient: "Chidi Okafor",
    bankName: "Access Bank Nigeria",
    accountNumber: "0123456789",
    amount: 150.00,
    currency: "USD",
    convertedAmount: 225000,
    convertedCurrency: "NGN",
    rate: 1500,
    fee: 2.50,
    type: "send",
    status: "completed",
    timestamp: "2026-07-13T07:12:00Z",
    reference: "SP-849204-CHIDI",
    category: "Family"
  },
  {
    id: "tx-102",
    sender: "Acme Corp US",
    recipient: "You",
    amount: 3200.00,
    currency: "USD",
    convertedAmount: 3200.00,
    convertedCurrency: "USD",
    rate: 1.0,
    fee: 0,
    type: "receive",
    status: "completed",
    timestamp: "2026-07-12T14:35:00Z",
    reference: "SP-109283-ACME",
    category: "Business"
  },
  {
    id: "tx-103",
    sender: "You",
    recipient: "Exchange Engine",
    amount: 1000.00,
    currency: "USD",
    convertedAmount: 920.00,
    convertedCurrency: "EUR",
    rate: 0.92,
    fee: 1.00,
    type: "convert",
    status: "completed",
    timestamp: "2026-07-10T11:04:00Z",
    reference: "SP-293849-CONV",
    category: "Investment"
  },
  {
    id: "tx-104",
    sender: "You",
    recipient: "Fatima Yusuf",
    bankName: "GTBank PLC",
    accountNumber: "0987654321",
    amount: 75.00,
    currency: "GBP",
    convertedAmount: 146250,
    convertedCurrency: "NGN",
    rate: 1950,
    fee: 1.20,
    type: "send",
    status: "completed",
    timestamp: "2026-07-09T09:15:00Z",
    reference: "SP-485923-FATIMA",
    category: "Education"
  },
  {
    id: "tx-105",
    sender: "You",
    recipient: "Lagos Electric Power",
    bankName: "EKEDC Utility",
    amount: 45000,
    currency: "NGN",
    convertedAmount: 45000,
    convertedCurrency: "NGN",
    rate: 1.0,
    fee: 100,
    type: "send",
    status: "completed",
    timestamp: "2026-07-08T16:45:00Z",
    reference: "SP-593028-UTIL",
    category: "Utilities"
  }
];

// Mock card state
let cardState = {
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
  },
  cards: [
    {
      id: "card-1",
      cardNumber: "4532  8901  2345  7810",
      expiryDate: "11/30",
      cvv: "382",
      cardholderName: "SwiftPay User",
      label: "Main Business Card",
      cardType: "Visa",
      colorTheme: "indigo",
      isFrozen: false,
      limits: {
        dailyLimitUSD: 5000,
        spentTodayUSD: 350.20
      }
    }
  ]
};

// Base conversion rates (relative to 1 USD)
const currencyRates: Record<string, number> = {
  USD: 1.0,
  NGN: 1500.0, // Nigerian Naira
  GBP: 0.78,   // British Pound
  EUR: 0.92,   // Euro
  CAD: 1.36    // Canadian Dollar
};

// Helper function to load transactions
async function getTransactionsFromDb() {
  if (useSupabase && isDbInitialized) {
    try {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("timestamp", { ascending: false });
      if (!error && data) {
        return data;
      }
      console.error("Error loading transactions from Supabase:", error);
    } catch (err) {
      console.error("Supabase load exception:", err);
    }
  }
  return transactions;
}

// Helper function to save a transaction
async function addTransactionToDb(newTx: Transaction) {
  transactions.unshift(newTx);
  if (useSupabase && isDbInitialized) {
    try {
      const { error } = await supabase
        .from("transactions")
        .insert({
          id: newTx.id,
          sender: newTx.sender,
          recipient: newTx.recipient,
          bankName: newTx.bankName,
          accountNumber: newTx.accountNumber,
          amount: newTx.amount,
          currency: newTx.currency,
          convertedAmount: newTx.convertedAmount,
          convertedCurrency: newTx.convertedCurrency,
          rate: newTx.rate,
          fee: newTx.fee,
          type: newTx.type,
          status: newTx.status,
          timestamp: newTx.timestamp,
          reference: newTx.reference,
          category: newTx.category
        });
      if (error) {
        console.error("Error inserting transaction to Supabase:", error);
      }
    } catch (err) {
      console.error("Supabase insert exception:", err);
    }
  }
}

// Helper function to load card state
async function getCardStateFromDb() {
  if (useSupabase && isDbInitialized) {
    try {
      const { data: dbState, error: stateErr } = await supabase
        .from("card_state")
        .select("*")
        .eq("id", "primary")
        .single();
      
      const { data: dbCards, error: cardsErr } = await supabase
        .from("virtual_cards")
        .select("*");
      
      if (!stateErr && dbState) {
        const mappedCards = (dbCards || []).map(c => ({
          id: c.id,
          cardNumber: c.cardNumber,
          expiryDate: c.expiryDate,
          cvv: c.cvv,
          cardholderName: c.cardholderName,
          label: c.label,
          cardType: c.cardType,
          colorTheme: c.colorTheme,
          isFrozen: c.isFrozen,
          limits: {
            dailyLimitUSD: parseFloat(c.dailyLimitUSD) || 2000,
            spentTodayUSD: parseFloat(c.spentTodayUSD) || 0
          }
        }));

        return {
          isFrozen: dbState.isFrozen,
          cardNumber: dbState.cardNumber,
          expiryDate: dbState.expiryDate,
          cvv: dbState.cvv,
          cardholderName: dbState.cardholderName,
          balanceUSD: parseFloat(dbState.balanceUSD) || 0,
          balanceNGN: parseFloat(dbState.balanceNGN) || 0,
          balanceGBP: parseFloat(dbState.balanceGBP) || 0,
          balanceEUR: parseFloat(dbState.balanceEUR) || 0,
          limits: {
            dailyLimitUSD: parseFloat(dbState.dailyLimitUSD) || 5000,
            spentTodayUSD: parseFloat(dbState.spentTodayUSD) || 350.20
          },
          cards: mappedCards
        };
      }
      console.error("Error loading card state from Supabase:", stateErr);
    } catch (err) {
      console.error("Supabase card state load exception:", err);
    }
  }
  return cardState;
}

// Helper function to update card state
async function updateCardStateInDb(updatedFields: Partial<any>) {
  // Sync in-memory fallback
  cardState = { ...cardState, ...updatedFields };

  if (useSupabase && isDbInitialized) {
    try {
      const dbUpdate: any = {};
      if (updatedFields.isFrozen !== undefined) dbUpdate.isFrozen = updatedFields.isFrozen;
      if (updatedFields.balanceUSD !== undefined) dbUpdate.balanceUSD = updatedFields.balanceUSD;
      if (updatedFields.balanceNGN !== undefined) dbUpdate.balanceNGN = updatedFields.balanceNGN;
      if (updatedFields.balanceGBP !== undefined) dbUpdate.balanceGBP = updatedFields.balanceGBP;
      if (updatedFields.balanceEUR !== undefined) dbUpdate.balanceEUR = updatedFields.balanceEUR;
      
      if (updatedFields.limits !== undefined) {
        if (updatedFields.limits.dailyLimitUSD !== undefined) dbUpdate.dailyLimitUSD = updatedFields.limits.dailyLimitUSD;
        if (updatedFields.limits.spentTodayUSD !== undefined) dbUpdate.spentTodayUSD = updatedFields.limits.spentTodayUSD;
      }

      const { error } = await supabase
        .from("card_state")
        .update(dbUpdate)
        .eq("id", "primary");
      
      if (error) {
        console.error("Error updating card_state in Supabase:", error);
      }
    } catch (err) {
      console.error("Supabase card state update exception:", err);
    }
  }
}

// Helper function to toggle card freeze
async function toggleFreezeCardInDb(cardId: string) {
  let finalFrozen = false;
  
  if (cardId === "card-1") {
    cardState.isFrozen = !cardState.isFrozen;
    finalFrozen = cardState.isFrozen;
  }
  
  if (cardState.cards) {
    const card = cardState.cards.find(c => c.id === cardId);
    if (card) {
      card.isFrozen = !card.isFrozen;
      finalFrozen = card.isFrozen;
    }
  }

  if (useSupabase && isDbInitialized) {
    try {
      const { data: dbCard, error: fetchErr } = await supabase
        .from("virtual_cards")
        .select("isFrozen")
        .eq("id", cardId)
        .single();
      
      if (!fetchErr && dbCard) {
        finalFrozen = !dbCard.isFrozen;
        await supabase
          .from("virtual_cards")
          .update({ isFrozen: finalFrozen })
          .eq("id", cardId);
        
        if (cardId === "card-1") {
          await supabase.from("card_state").update({ isFrozen: finalFrozen }).eq("id", "primary");
        }
      }
    } catch (err) {
      console.error("Supabase toggle freeze exception:", err);
    }
  }

  return finalFrozen;
}

// Helper function to update card limit
async function updateCardLimitInDb(cardId: string, limit: number) {
  if (cardId === "card-1") {
    cardState.limits.dailyLimitUSD = limit;
  }
  
  if (cardState.cards) {
    const card = cardState.cards.find(c => c.id === cardId);
    if (card) {
      card.limits.dailyLimitUSD = limit;
    }
  }

  if (useSupabase && isDbInitialized) {
    try {
      await supabase
        .from("virtual_cards")
        .update({ dailyLimitUSD: limit })
        .eq("id", cardId);
      
      if (cardId === "card-1") {
        await supabase.from("card_state").update({ dailyLimitUSD: limit }).eq("id", "primary");
      }
    } catch (err) {
      console.error("Supabase update limit exception:", err);
    }
  }
}

// Helper function to create card
async function createVirtualCardInDb(newCard: any) {
  if (!cardState.cards) {
    cardState.cards = [];
  }
  cardState.cards.push(newCard);

  if (useSupabase && isDbInitialized) {
    try {
      const dbCard = {
        id: newCard.id,
        cardNumber: newCard.cardNumber,
        expiryDate: newCard.expiryDate,
        cvv: newCard.cvv,
        cardholderName: newCard.cardholderName,
        label: newCard.label,
        cardType: newCard.cardType,
        colorTheme: newCard.colorTheme,
        isFrozen: newCard.isFrozen,
        dailyLimitUSD: newCard.limits.dailyLimitUSD,
        spentTodayUSD: newCard.limits.spentTodayUSD
      };

      await supabase
        .from("virtual_cards")
        .insert(dbCard);
    } catch (err) {
      console.error("Supabase create card exception:", err);
    }
  }
}

// Helper function to delete card
async function deleteVirtualCardFromDb(cardId: string) {
  if (cardState.cards) {
    cardState.cards = cardState.cards.filter(c => c.id !== cardId);
  }

  if (useSupabase && isDbInitialized) {
    try {
      await supabase
        .from("virtual_cards")
        .delete()
        .eq("id", cardId);
    } catch (err) {
      console.error("Supabase delete card exception:", err);
    }
  }
}

// Get current conversion rates with a small dynamic fluctuation
app.get("/api/rates", (req, res) => {
  const dynamicRates: Record<string, number> = {};
  Object.keys(currencyRates).forEach(currency => {
    // Generate small fluctuation between -0.5% and +0.5%
    const fluctuation = 1 + (Math.random() * 0.01 - 0.005);
    dynamicRates[currency] = parseFloat((currencyRates[currency] * fluctuation).toFixed(4));
  });
  res.json({
    base: "USD",
    rates: dynamicRates,
    timestamp: new Date().toISOString()
  });
});

// Get database status
app.get("/api/db-status", async (req, res) => {
  await testSupabaseConnection();
  res.json({
    connected: useSupabase,
    initialized: isDbInitialized,
    supabaseUrl: SUPABASE_URL,
    sql: `-- SQL Initialization for SwiftPay Supabase Integration

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  sender TEXT NOT NULL,
  recipient TEXT NOT NULL,
  "bankName" TEXT,
  "accountNumber" TEXT,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL,
  "convertedAmount" NUMERIC,
  "convertedCurrency" TEXT,
  rate NUMERIC,
  fee NUMERIC,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  reference TEXT UNIQUE,
  category TEXT
);

-- Create card_state table
CREATE TABLE IF NOT EXISTS card_state (
  id TEXT PRIMARY KEY,
  "isFrozen" BOOLEAN DEFAULT false,
  "cardNumber" TEXT,
  "expiryDate" TEXT,
  cvv TEXT,
  "cardholderName" TEXT,
  "balanceUSD" NUMERIC DEFAULT 5420.50,
  "balanceNGN" NUMERIC DEFAULT 8130750.00,
  "balanceGBP" NUMERIC DEFAULT 4210.20,
  "balanceEUR" NUMERIC DEFAULT 3850.10,
  "dailyLimitUSD" NUMERIC DEFAULT 5000,
  "spentTodayUSD" NUMERIC DEFAULT 350.20
);

-- Create virtual_cards table
CREATE TABLE IF NOT EXISTS virtual_cards (
  id TEXT PRIMARY KEY,
  "cardNumber" TEXT NOT NULL,
  "expiryDate" TEXT NOT NULL,
  cvv TEXT NOT NULL,
  "cardholderName" TEXT NOT NULL,
  label TEXT NOT NULL,
  "cardType" TEXT DEFAULT 'Visa',
  "colorTheme" TEXT DEFAULT 'rose',
  "isFrozen" BOOLEAN DEFAULT false,
  "dailyLimitUSD" NUMERIC DEFAULT 2000,
  "spentTodayUSD" NUMERIC DEFAULT 0
);

-- Insert initial card state if not exists
INSERT INTO card_state (id, "isFrozen", "cardNumber", "expiryDate", cvv, "cardholderName", "balanceUSD", "balanceNGN", "balanceGBP", "balanceEUR", "dailyLimitUSD", "spentTodayUSD")
VALUES ('primary', false, '4532  8901  2345  7810', '11/30', '382', 'SwiftPay User', 5420.50, 8130750.00, 4210.20, 3850.10, 5000, 350.20)
ON CONFLICT (id) DO NOTHING;

-- Insert initial virtual card if not exists
INSERT INTO virtual_cards (id, "cardNumber", "expiryDate", cvv, "cardholderName", label, "cardType", "colorTheme", "isFrozen", "dailyLimitUSD", "spentTodayUSD")
VALUES ('card-1', '4532  8901  2345  7810', '11/30', '382', 'SwiftPay User', 'Main Business Card', 'Visa', 'indigo', false, 5000, 350.20)
ON CONFLICT (id) DO NOTHING;

-- Insert initial transactions if not exists
INSERT INTO transactions (id, sender, recipient, "bankName", "accountNumber", amount, currency, "convertedAmount", "convertedCurrency", rate, fee, type, status, timestamp, reference, category)
VALUES 
('tx-101', 'You', 'Chidi Okafor', 'Access Bank Nigeria', '0123456789', 150.00, 'USD', 225000, 'NGN', 1500, 2.50, 'send', 'completed', '2026-07-13T07:12:00Z', 'SP-849204-CHIDI', 'Family'),
('tx-102', 'Acme Corp US', 'You', 'SwiftPay Digital Network', 'SP-Wallet', 3200.00, 'USD', 3200.00, 'USD', 1.0, 0, 'receive', 'completed', '2026-07-12T14:35:00Z', 'SP-109283-ACME', 'Business'),
('tx-103', 'You', 'Exchange Engine', 'SwiftPay Digital Network', 'SP-Wallet', 1000.00, 'USD', 920.00, 'EUR', 0.92, 1.00, 'convert', 'completed', '2026-07-10T11:04:00Z', 'SP-293849-CONV', 'Investment'),
('tx-104', 'You', 'Fatima Yusuf', 'GTBank PLC', '0987654321', 75.00, 'GBP', 146250, 'NGN', 1950, 1.20, 'send', 'completed', '2026-07-09T09:15:00Z', 'SP-485923-FATIMA', 'Education'),
('tx-105', 'You', 'Lagos Electric Power', 'EKEDC Utility', 'SP-Wallet', 45000, 'NGN', 45000, 'NGN', 1.0, 100, 'send', 'completed', '2026-07-08T16:45:00Z', 'SP-593028-UTIL', 'Utilities')
ON CONFLICT (id) DO NOTHING;`
  });
});

// Get transactions
app.get("/api/transactions", async (req, res) => {
  const currentTransactions = await getTransactionsFromDb();
  res.json({ transactions: currentTransactions });
});

// Add custom send/receive transactions
app.post("/api/transactions", async (req, res) => {
  const { recipient, bankName, accountNumber, amount, currency, convertedCurrency, category } = req.body;
  if (!amount || !currency || !recipient) {
    return res.status(400).json({ error: "Missing required transaction fields" });
  }

  // Calculate rate
  const rateFromUSD = currencyRates[currency] || 1;
  const rateToUSD = currencyRates[convertedCurrency] || 1;
  // Rate from "currency" to "convertedCurrency"
  const exchangeRate = parseFloat((rateToUSD / rateFromUSD).toFixed(4));
  
  const convertedAmount = parseFloat((amount * exchangeRate).toFixed(2));
  const fee = parseFloat((amount * 0.015).toFixed(2)); // 1.5% swift fee

  const newTx: Transaction = {
    id: `tx-${Date.now()}`,
    sender: "You",
    recipient,
    bankName: bankName || "SwiftPay Digital Network",
    accountNumber: accountNumber || "SP-Wallet",
    amount: parseFloat(amount),
    currency,
    convertedAmount,
    convertedCurrency,
    rate: exchangeRate,
    fee,
    type: "send",
    status: "completed",
    timestamp: new Date().toISOString(),
    reference: `SP-${Math.floor(100000 + Math.random() * 900000)}-TX`,
    category: category || "Business"
  };

  const currentCardState = await getCardStateFromDb();

  // Adjust card balance
  const balanceUpdate: Partial<any> = {};
  if (currency === "USD") {
    balanceUpdate.balanceUSD = currentCardState.balanceUSD - (newTx.amount + fee);
  } else if (currency === "NGN") {
    balanceUpdate.balanceNGN = currentCardState.balanceNGN - (newTx.amount + fee * 1500);
  } else if (currency === "GBP") {
    balanceUpdate.balanceGBP = currentCardState.balanceGBP - (newTx.amount + fee);
  } else if (currency === "EUR") {
    balanceUpdate.balanceEUR = currentCardState.balanceEUR - (newTx.amount + fee);
  }

  await updateCardStateInDb(balanceUpdate);
  await addTransactionToDb(newTx);

  const updatedState = await getCardStateFromDb();
  res.status(201).json({ success: true, transaction: newTx, cardState: updatedState });
});

// Currency Conversion Route (In-app balance convert)
app.post("/api/transactions/convert", async (req, res) => {
  const { fromCurrency, toCurrency, amount } = req.body;
  if (!fromCurrency || !toCurrency || !amount) {
    return res.status(400).json({ error: "Missing conversion parameters" });
  }

  const numAmount = parseFloat(amount);
  const rateFrom = currencyRates[fromCurrency] || 1;
  const rateTo = currencyRates[toCurrency] || 1;
  const exchangeRate = parseFloat((rateTo / rateFrom).toFixed(4));
  const convertedAmount = parseFloat((numAmount * exchangeRate).toFixed(2));
  const fee = parseFloat((numAmount * 0.005).toFixed(2)); // 0.5% conversion fee

  const currentCardState = await getCardStateFromDb();

  // Verify balance
  let hasBalance = false;
  if (fromCurrency === "USD" && currentCardState.balanceUSD >= numAmount) {
    hasBalance = true;
  } else if (fromCurrency === "NGN" && currentCardState.balanceNGN >= numAmount) {
    hasBalance = true;
  } else if (fromCurrency === "GBP" && currentCardState.balanceGBP >= numAmount) {
    hasBalance = true;
  } else if (fromCurrency === "EUR" && currentCardState.balanceEUR >= numAmount) {
    hasBalance = true;
  } else {
    hasBalance = true; // Let prototype succeed but reduce corresponding balance
  }

  const balanceUpdate: Partial<any> = {};

  // Apply actual subtraction/addition
  if (hasBalance) {
    if (fromCurrency === "USD") balanceUpdate.balanceUSD = currentCardState.balanceUSD - numAmount;
    if (fromCurrency === "NGN") balanceUpdate.balanceNGN = currentCardState.balanceNGN - numAmount;
    if (fromCurrency === "GBP") balanceUpdate.balanceGBP = currentCardState.balanceGBP - numAmount;
    if (fromCurrency === "EUR") balanceUpdate.balanceEUR = currentCardState.balanceEUR - numAmount;

    const getTargetStartBal = (cur: string) => {
      if (cur === "USD") return balanceUpdate.balanceUSD !== undefined ? balanceUpdate.balanceUSD : currentCardState.balanceUSD;
      if (cur === "NGN") return balanceUpdate.balanceNGN !== undefined ? balanceUpdate.balanceNGN : currentCardState.balanceNGN;
      if (cur === "GBP") return balanceUpdate.balanceGBP !== undefined ? balanceUpdate.balanceGBP : currentCardState.balanceGBP;
      if (cur === "EUR") return balanceUpdate.balanceEUR !== undefined ? balanceUpdate.balanceEUR : currentCardState.balanceEUR;
      return 0;
    };

    const targetBalAfterAdd = getTargetStartBal(toCurrency) + (convertedAmount - fee);
    if (toCurrency === "USD") balanceUpdate.balanceUSD = targetBalAfterAdd;
    if (toCurrency === "NGN") balanceUpdate.balanceNGN = targetBalAfterAdd;
    if (toCurrency === "GBP") balanceUpdate.balanceGBP = targetBalAfterAdd;
    if (toCurrency === "EUR") balanceUpdate.balanceEUR = targetBalAfterAdd;
  }

  const newTx: Transaction = {
    id: `tx-${Date.now()}`,
    sender: "You",
    recipient: "Exchange Wallet",
    amount: numAmount,
    currency: fromCurrency,
    convertedAmount: convertedAmount,
    convertedCurrency: toCurrency,
    rate: exchangeRate,
    fee,
    type: "convert",
    status: "completed",
    timestamp: new Date().toISOString(),
    reference: `SP-${Math.floor(100000 + Math.random() * 900000)}-CONV`,
    category: "Savings"
  };

  await updateCardStateInDb(balanceUpdate);
  await addTransactionToDb(newTx);

  const updatedState = await getCardStateFromDb();
  res.json({ success: true, transaction: newTx, cardState: updatedState });
});

// Card endpoints
app.get("/api/card", async (req, res) => {
  const currentCardState = await getCardStateFromDb();
  res.json(currentCardState);
});

app.post("/api/card/toggle-freeze", async (req, res) => {
  const { cardId } = req.body;
  const newFrozen = await toggleFreezeCardInDb(cardId || "card-1");
  const updatedState = await getCardStateFromDb();
  res.json({ success: true, isFrozen: newFrozen, cardState: updatedState });
});

app.post("/api/card/update-limit", async (req, res) => {
  const { cardId, limit } = req.body;
  const numLimit = parseFloat(limit);
  if (isNaN(numLimit) || numLimit <= 0) {
    return res.status(400).json({ error: "Invalid limit value" });
  }

  await updateCardLimitInDb(cardId || "card-1", numLimit);
  const updatedState = await getCardStateFromDb();
  res.json({ success: true, cardState: updatedState });
});

app.post("/api/card/create", async (req, res) => {
  const { cardholderName, label, cardType, colorTheme, dailyLimitUSD } = req.body;
  if (!cardholderName || !label) {
    return res.status(400).json({ error: "Cardholder name and card purpose are required" });
  }

  const prefix = cardType === "Visa" ? "4" : "5";
  const numPart = Array.from({ length: 15 }, () => Math.floor(Math.random() * 10)).join("");
  const formattedNum = (prefix + numPart).replace(/(\d{4})/g, "$1  ").trim();

  const future = new Date();
  future.setFullYear(future.getFullYear() + 4);
  const expiryDate = `${String(future.getMonth() + 1).padStart(2, "0")}/${String(future.getFullYear() % 100)}`;
  const cvv = Math.floor(100 + Math.random() * 900).toString();

  const newCard = {
    id: `card-${Date.now()}`,
    cardNumber: formattedNum,
    expiryDate,
    cvv,
    cardholderName,
    label,
    cardType: cardType || "Visa",
    colorTheme: colorTheme || "rose",
    isFrozen: false,
    limits: {
      dailyLimitUSD: parseFloat(dailyLimitUSD) || 2000,
      spentTodayUSD: 0
    }
  };

  await createVirtualCardInDb(newCard);
  const updatedState = await getCardStateFromDb();

  res.json({ success: true, card: newCard, cardState: updatedState });
});

app.post("/api/card/delete", async (req, res) => {
  const { cardId } = req.body;
  if (!cardId || cardId === "card-1") {
    return res.status(400).json({ error: "Cannot delete the primary virtual card" });
  }

  await deleteVirtualCardFromDb(cardId);
  const updatedState = await getCardStateFromDb();

  res.json({ success: true, cardState: updatedState });
});

// AI Financial Advisor Proxy
app.post("/api/ai/advisor", async (req, res) => {
  try {
    const { message, chatHistory } = req.body;
    
    // Check for API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return res.json({
        response: "Hi there! I am your SwiftPay AI Financial Advisor. It looks like you haven't fully configured your Gemini API key in **Settings > Secrets** yet, but I can still assist you locally! Let me know how I can help with your cross-border currency transfers to Nigeria or global payments.",
        local: true
      });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const systemInstruction = `
You are "SwiftPay AI Financial Advisor", a highly sophisticated, institutional yet modern financial assistant integrated within SwiftPay (a secure, high-velocity cross-border payment application specializing in corridor routes like US, UK, Canada to Nigeria and Europe).

Your characteristics:
1. **Velocity and Efficiency**: Deliver high-utility answers with zero fluff. Users are looking for rapid, accurate support.
2. **Actionable Wisdom**: Guide users on optimal timing for Naira (NGN), USD, GBP, or EUR exchanges based on rate dynamics, inflation trends, and smart liquidity.
3. **Budget and Cash Flow Optimization**: Help them analyze cross-border transaction fees (1.5% standard fee, 0.5% conversion fee) and recommend cost-effective frequencies.
4. **Friendly and Empowering**: Be highly professional, secure, and encouraging. Never give literal legal/investment advice, but provide helpful comparative perspectives.
5. **STRICTLY NO EMOJIS**: You are forbidden from using any emojis or icons as characters (e.g., do NOT use 🚀, 📈, 💰, 💵, 💳, 💸, etc.) under any circumstances. Instead, use clean Markdown, high-utility text formatting, lists, or simple tables to structure your advice.

User Context:
- Active balances: USD $5,420.50, NGN ₦8,130,750.00, GBP £4,210.20, EUR €3,850.10.
- SwiftPay standard transfer speed: Under 2 minutes.
- Transfer fee: 1.5% standard, conversion fee: 0.5%.

Respond to user queries clearly. Use Markdown for structuring bullet points and key rates or metrics beautifully.
`;

    // Map history to Google GenAI structure if provided
    const chatParts: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach((h: any) => {
        chatParts.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.content }]
        });
      });
    }

    // Append current message
    chatParts.push({
      role: "user",
      parts: [{ text: message }]
    });

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatParts,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({
      response: result.text || "I was unable to synthesize a financial response. Please try again.",
      local: false
    });

  } catch (error: any) {
    console.error("Gemini AI API Error:", error);
    res.json({
      response: "Hello! I ran into an issue communicating with the AI intelligence network. However, I can share that SwiftPay's transfer rate to Nigeria (NGN) is currently hovering at ₦1,500 per USD. Let me know if you would like me to explain how to plan your transfers for maximum cost savings!",
      error: error.message,
      local: true
    });
  }
});

// Export app for serverless deployment (Vercel)
export default app;

// Only start listening and setup static files/Vite if not running as a Vercel serverless function
if (!process.env.VERCEL) {
  // Vite or production static server setup
  const startServer = async () => {
    if (process.env.NODE_ENV !== "production") {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), "dist");
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  };

  startServer();
}

