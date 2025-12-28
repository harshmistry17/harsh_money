export type RecurrenceType = "daily" | "weekly" | "monthly" | "yearly";
export type TransactionType = "income" | "spending" | "transfer";

export interface FixedTransaction {
  id: string;
  name: string;
  amount: number;
  account_id: string;
  category: string;
  transaction_type: TransactionType;
  transfer_account_id?: string;
  recurrence: RecurrenceType;
  next_due_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface Account {
  id: string;
  account_name: string;
  account_color: string;
  current_amount: number;
}
