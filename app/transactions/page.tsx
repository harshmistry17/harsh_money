"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import AtomIcon from "@/components/icons/atom";
import AuthGuard from "@/components/auth/auth-guard";
import TransactionForm from "@/components/transactions/transaction-form";
import QuickTemplates from "@/components/transactions/quick-templates";
import TransactionsTable from "@/components/transactions/transactions-table";
import TransactionEditDialog from "@/components/transactions/transaction-edit-dialog";
import { createClient } from "@/lib/supabase/client";
import type { Transaction, Account, DailyTransactionData } from "@/lib/types/transaction";
import { getCurrentUser } from "@/lib/auth";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchTransactions(), fetchAccounts()]);
    setLoading(false);
  };

  const fetchTransactions = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_transaction")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (data) {
      // Flatten all transactions from all dates
      const allTransactions: Transaction[] = [];
      data.forEach((dailyData: DailyTransactionData) => {
        if (Array.isArray(dailyData.transaction_data)) {
          allTransactions.push(...dailyData.transaction_data);
        }
      });
      setTransactions(allTransactions);
    }
  };

  const fetchAccounts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_account")
      .select("id, account_name, account_color, current_amount")
      .eq("user_id", user.id)
      .eq("is_archived", false)
      .order("account_name");

    if (data) setAccounts(data);
  };

  const handleTransactionAdded = () => {
    fetchData();
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
  };

  const handleTransactionUpdated = () => {
    setEditingTransaction(null);
    fetchData();
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (!user) return;
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    // Find which date contains this transaction
    const { data: allDailyData } = await supabase
      .from("m_transaction")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (allDailyData) {
      for (const dailyData of allDailyData) {
        const transactions = dailyData.transaction_data as Transaction[];
        const transactionIndex = transactions.findIndex((t) => t.id === transactionId);

        if (transactionIndex !== -1) {
          const transaction = transactions[transactionIndex];

          // Reverse the account balance change
          const account = accounts.find((a) => a.id === transaction.account_id);
          if (account) {
            let newAmount = account.current_amount;

            if (transaction.transaction_type === "income") {
              newAmount -= transaction.amount;
            } else if (transaction.transaction_type === "spending") {
              newAmount += transaction.amount;
            } else if (transaction.transaction_type === "transfer") {
              newAmount += transaction.amount;

              // Reverse transfer account
              if (transaction.transfer_account_id) {
                const transferAccount = accounts.find(
                  (a) => a.id === transaction.transfer_account_id
                );
                if (transferAccount) {
                  await supabase
                    .from("m_account")
                    .update({ current_amount: transferAccount.current_amount - transaction.amount })
                    .eq("id", transaction.transfer_account_id)
                    .eq("user_id", user.id);
                }
              }
            }

            await supabase
              .from("m_account")
              .update({ current_amount: newAmount })
              .eq("id", transaction.account_id)
              .eq("user_id", user.id);
          }

          // Remove transaction from the array
          const updatedTransactions = transactions.filter((t) => t.id !== transactionId);

          if (updatedTransactions.length === 0) {
            // Delete the entire day record if no transactions left
            await supabase.from("m_transaction").delete().eq("date", dailyData.date).eq("user_id", user.id);
          } else {
            // Update with remaining transactions
            await supabase
              .from("m_transaction")
              .update({
                transaction_data: updatedTransactions,
                updated_at: new Date().toISOString(),
              })
              .eq("date", dailyData.date)
              .eq("user_id", user.id);
          }

          break;
        }
      }
    }

    fetchData();
  };

  if (loading) {
    return (
      <DashboardPageLayout
        header={{
          title: "Transactions",
          description: "Manage your transactions",
          icon: AtomIcon,
        }}
      >
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </DashboardPageLayout>
    );
  }

  return (
    <AuthGuard>
      <DashboardPageLayout
        header={{
          title: "Transactions",
          description: "Manage your transactions",
          icon: AtomIcon,
        }}
      >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Column 1: Transaction Form (25%) */}
        <div className="lg:col-span-1">
          <TransactionForm onSubmit={handleTransactionAdded} />
        </div>

        {/* Column 2: Quick Templates (25%) */}
        <div className="lg:col-span-1">
          <QuickTemplates onTemplateUsed={handleTransactionAdded} />
        </div>

        {/* Column 3: Transactions Table (50%) */}
        <div className="lg:col-span-2">
          <TransactionsTable
            transactions={transactions}
            accounts={accounts}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
          />
        </div>
      </div>

      {/* Edit Transaction Dialog */}
      {editingTransaction && (
        <TransactionEditDialog
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
          onSuccess={handleTransactionUpdated}
        />
      )}
    </DashboardPageLayout>
    </AuthGuard>
  );
}
