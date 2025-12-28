"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import type { Transaction, Account, TransactionType } from "@/lib/types/transaction";
import { CATEGORIES } from "@/lib/constants";

interface TransactionEditDialogProps {
  transaction: Transaction;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TransactionEditDialog({
  transaction,
  onClose,
  onSuccess,
}: TransactionEditDialogProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState(transaction.account_id);
  const [category, setCategory] = useState(transaction.category);
  const [name, setName] = useState(transaction.name);
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [transactionType, setTransactionType] = useState<TransactionType>(
    transaction.transaction_type
  );
  const [transferAccountId, setTransferAccountId] = useState(
    transaction.transfer_account_id || ""
  );

  const supabase = createClient();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    const { data } = await supabase
      .from("m_account")
      .select("id, account_name, account_color, current_amount")
      .eq("is_archived", false)
      .order("account_name");

    if (data) setAccounts(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // First, reverse the old transaction's effect on account balances
    const oldAccount = accounts.find((a) => a.id === transaction.account_id);
    if (oldAccount) {
      let reversedAmount = oldAccount.current_amount;

      if (transaction.transaction_type === "income") {
        reversedAmount -= transaction.amount;
      } else if (transaction.transaction_type === "spending") {
        reversedAmount += transaction.amount;
      } else if (transaction.transaction_type === "transfer") {
        reversedAmount += transaction.amount;

        if (transaction.transfer_account_id) {
          const oldTransferAccount = accounts.find(
            (a) => a.id === transaction.transfer_account_id
          );
          if (oldTransferAccount) {
            await supabase
              .from("m_account")
              .update({ current_amount: oldTransferAccount.current_amount - transaction.amount })
              .eq("id", transaction.transfer_account_id);
          }
        }
      }

      await supabase
        .from("m_account")
        .update({ current_amount: reversedAmount })
        .eq("id", transaction.account_id);
    }

    // Create updated transaction
    const updatedTransaction = {
      ...transaction,
      name,
      amount: parseFloat(amount),
      account_id: accountId,
      category,
      transaction_type: transactionType,
      transfer_account_id: transactionType === "transfer" ? transferAccountId : undefined,
    };

    // Find and update the transaction in the database
    const { data: allDailyData } = await supabase
      .from("m_transaction")
      .select("*")
      .order("date", { ascending: false });

    if (allDailyData) {
      for (const dailyData of allDailyData) {
        const transactions = dailyData.transaction_data as Transaction[];
        const transactionIndex = transactions.findIndex((t) => t.id === transaction.id);

        if (transactionIndex !== -1) {
          transactions[transactionIndex] = updatedTransaction;

          await supabase
            .from("m_transaction")
            .update({
              transaction_data: transactions,
              updated_at: new Date().toISOString(),
            })
            .eq("date", dailyData.date);

          break;
        }
      }
    }

    // Apply new transaction's effect on account balances
    const newAccount = accounts.find((a) => a.id === accountId);
    if (newAccount) {
      let newAmount = newAccount.current_amount;

      if (transactionType === "income") {
        newAmount += parseFloat(amount);
      } else if (transactionType === "spending") {
        newAmount -= parseFloat(amount);
      } else if (transactionType === "transfer") {
        newAmount -= parseFloat(amount);

        const transferAccount = accounts.find((a) => a.id === transferAccountId);
        if (transferAccount) {
          await supabase
            .from("m_account")
            .update({ current_amount: transferAccount.current_amount + parseFloat(amount) })
            .eq("id", transferAccountId);
        }
      }

      await supabase
        .from("m_account")
        .update({ current_amount: newAmount })
        .eq("id", accountId);
    }

    onSuccess();
  };

  const availableTransferAccounts = accounts.filter((a) => a.id !== accountId);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="uppercase">Edit Transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label className="uppercase text-xs">Account</Label>
            <Select value={accountId} onValueChange={setAccountId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: account.account_color }}
                      />
                      {account.account_name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="uppercase text-xs">Category</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="uppercase text-xs">Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Transaction name"
              required
            />
          </div>

          <div>
            <Label className="uppercase text-xs">Amount</Label>
            <Input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <Label className="uppercase text-xs">Type</Label>
            <Select
              value={transactionType}
              onValueChange={(v) => setTransactionType(v as TransactionType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="spending">Spending</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {transactionType === "transfer" && (
            <div>
              <Label className="uppercase text-xs">Transfer To</Label>
              <Select value={transferAccountId} onValueChange={setTransferAccountId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {availableTransferAccounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: account.account_color }}
                        />
                        {account.account_name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex gap-2">
            <Button type="submit" className="flex-1 uppercase text-xs">
              Update
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="uppercase text-xs">
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
