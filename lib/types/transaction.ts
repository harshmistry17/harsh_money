export type TransactionType = "income" | "spending" | "transfer";

export interface Transaction {
  id: string;
  name: string;
  amount: number;
  account_id: string;
  category: string;
  transaction_type: TransactionType;
  transfer_account_id?: string;
  timestamp: string;
}

export interface DailyTransactionData {
  id: string;
  date: string;
  transaction_data: Transaction[];
  created_at?: string;
  updated_at?: string;
}

export interface TransactionTemplate {
  id: string;
  template_id: string;
  template_name: string;
  account_id: string;
  category: string;
  name: string;
  amount: number;
  transaction_type: TransactionType;
  transfer_account_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Account {
  id: string;
  account_name: string;
  account_color: string;
  current_amount: number;
}
