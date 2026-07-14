export interface Transaction {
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

export interface VirtualCard {
  id: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  label: string;
  cardType: "Visa" | "Mastercard";
  colorTheme: string;
  isFrozen: boolean;
  limits: {
    dailyLimitUSD: number;
    spentTodayUSD: number;
  };
}

export interface CardState {
  isFrozen: boolean;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  balanceUSD: number;
  balanceNGN: number;
  balanceGBP: number;
  balanceEUR: number;
  limits: {
    dailyLimitUSD: number;
    spentTodayUSD: number;
  };
  cards?: VirtualCard[];
}

export interface ExchangeRates {
  base: string;
  rates: Record<string, number>;
  timestamp: string;
}

export interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}
