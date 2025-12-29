"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import ProcessorIcon from "@/components/icons/proccesor";
import AuthGuard from "@/components/auth/auth-guard";
import FixedTransactionForm from "@/components/fixed-transactions/fixed-transaction-form";
import FixedTransactionCards from "@/components/fixed-transactions/fixed-transaction-cards";
import FixedTransactionEditDialog from "@/components/fixed-transactions/fixed-transaction-edit-dialog";
import { createClient } from "@/lib/supabase/client";
import type { FixedTransaction, Account } from "@/lib/types/fixed-transaction";
import { getCurrentUser } from "@/lib/auth";

export default function FixedTransactionsPage() {
  const [transactions, setTransactions] = useState<FixedTransaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTransaction, setEditingTransaction] = useState<FixedTransaction | null>(null);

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
      .from("m_fixed_transaction")
      .select("*")
      .eq("user_id", user.id)
      .order("next_due_date", { ascending: true });

    if (data) setTransactions(data);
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

  const handleEditTransaction = (transaction: FixedTransaction) => {
    setEditingTransaction(transaction);
  };

  const handleTransactionUpdated = () => {
    setEditingTransaction(null);
    fetchData();
  };

  const handleMarkNow = async (transaction: FixedTransaction) => {
    if (!user) return;
    if (!confirm("Mark this transaction as completed now?")) return;

    // Create a regular transaction
    const transactionData = {
      id: crypto.randomUUID(),
      name: transaction.name,
      amount: transaction.amount,
      account_id: transaction.account_id,
      category: transaction.category,
      transaction_type: transaction.transaction_type,
      transfer_account_id: transaction.transfer_account_id,
      timestamp: new Date().toISOString(),
    };

    const today = new Date().toISOString().split("T")[0];

    // Add to m_transaction
    const { data: existingData } = await supabase
      .from("m_transaction")
      .select("*")
      .eq("date", today)
      .eq("user_id", user.id)
      .single();

    if (existingData) {
      const updatedTransactions = [...existingData.transaction_data, transactionData];
      await supabase
        .from("m_transaction")
        .update({
          transaction_data: updatedTransactions,
          updated_at: new Date().toISOString(),
        })
        .eq("date", today)
        .eq("user_id", user.id);
    } else {
      await supabase.from("m_transaction").insert({
        date: today,
        transaction_data: [transactionData],
        user_id: user.id,
      });
    }

    // Update account balances
    const account = accounts.find((a) => a.id === transaction.account_id);
    if (account) {
      let newAmount = account.current_amount;

      if (transaction.transaction_type === "income") {
        newAmount += transaction.amount;
      } else if (transaction.transaction_type === "spending") {
        newAmount -= transaction.amount;
      } else if (transaction.transaction_type === "transfer" && transaction.transfer_account_id) {
        newAmount -= transaction.amount;
        const transferAccount = accounts.find((a) => a.id === transaction.transfer_account_id);
        if (transferAccount) {
          await supabase
            .from("m_account")
            .update({ current_amount: transferAccount.current_amount + transaction.amount })
            .eq("id", transaction.transfer_account_id)
            .eq("user_id", user.id);
        }
      }

      await supabase
        .from("m_account")
        .update({ current_amount: newAmount })
        .eq("id", transaction.account_id)
        .eq("user_id", user.id);
    }

    // Calculate next due date based on recurrence
    const currentDate = new Date(transaction.next_due_date);
    let nextDate = new Date(currentDate);

    switch (transaction.recurrence) {
      case "daily":
        nextDate.setDate(nextDate.getDate() + 1);
        break;
      case "weekly":
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case "monthly":
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case "yearly":
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
    }

    // Update next_due_date in fixed transaction
    await supabase
      .from("m_fixed_transaction")
      .update({ next_due_date: nextDate.toISOString().split("T")[0] })
      .eq("id", transaction.id)
      .eq("user_id", user.id);

    fetchData();
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (!user) return;
    if (!confirm("Are you sure you want to delete this fixed transaction?")) return;

    await supabase.from("m_fixed_transaction").delete().eq("id", transactionId).eq("user_id", user.id);
    fetchData();
  };

  if (loading) {
    return (
      <DashboardPageLayout
        header={{
          title: "Fixed Transaction",
          description: "Manage your fixed transactions",
          icon: ProcessorIcon,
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
          title: "Fixed Transaction",
          description: "Manage your fixed transactions",
          icon: ProcessorIcon,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Column 1: Fixed Transactions (50%) */}
        <div className="space-y-4">
          <h3 className="text-lg font-display uppercase">Fixed Transactions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Form (25%) */}
            <div>
              <FixedTransactionForm onSubmit={handleTransactionAdded} />
            </div>

            {/* Display Cards (25%) */}
            <div>
              <FixedTransactionCards
                transactions={transactions}
                accounts={accounts}
                onEdit={handleEditTransaction}
                onDelete={handleDeleteTransaction}
                onMarkNow={handleMarkNow}
              />
            </div>
          </div>
        </div>

        {/* Column 2: Empty (50%) */}
        <div className="hidden lg:block">
          {/* Reserved for future features */}
        </div>
      </div>

      {/* Edit Dialog */}
      {editingTransaction && (
        <FixedTransactionEditDialog
          transaction={editingTransaction}
          onClose={() => setEditingTransaction(null)}
          onSuccess={handleTransactionUpdated}
        />
      )}
    </DashboardPageLayout>
    </AuthGuard>
  );
}
