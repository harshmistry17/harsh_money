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
import { getCurrentUser } from "@/lib/auth";
import type { FixedTransaction, Account, TransactionType, RecurrenceType } from "@/lib/types/fixed-transaction";
import { CATEGORIES } from "@/lib/constants";

interface FixedTransactionEditDialogProps {
  transaction: FixedTransaction;
  onClose: () => void;
  onSuccess: () => void;
}

export default function FixedTransactionEditDialog({
  transaction,
  onClose,
  onSuccess,
}: FixedTransactionEditDialogProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState(transaction.account_id);
  const [category, setCategory] = useState(transaction.category);
  const [name, setName] = useState(transaction.name);
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [nextDueDate, setNextDueDate] = useState(transaction.next_due_date);
  const [transactionType, setTransactionType] = useState<TransactionType>(
    transaction.transaction_type
  );
  const [transferAccountId, setTransferAccountId] = useState(
    transaction.transfer_account_id || ""
  );
  const [recurrence, setRecurrence] = useState<RecurrenceType>(transaction.recurrence);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchAccounts();
    }
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const updatedTransaction = {
      name,
      amount: parseFloat(amount),
      account_id: accountId,
      category,
      transaction_type: transactionType,
      transfer_account_id: transactionType === "transfer" ? transferAccountId : null,
      recurrence,
      next_due_date: nextDueDate,
    };

    await supabase
      .from("m_fixed_transaction")
      .update(updatedTransaction)
      .eq("id", transaction.id)
      .eq("user_id", user.id);

    onSuccess();
  };

  const availableTransferAccounts = accounts.filter((a) => a.id !== accountId);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="uppercase">Edit Fixed Transaction</DialogTitle>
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
            <Label className="uppercase text-xs">Next Due Date</Label>
            <Input
              type="date"
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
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

          <div>
            <Label className="uppercase text-xs">Recurrence</Label>
            <Select
              value={recurrence}
              onValueChange={(v) => setRecurrence(v as RecurrenceType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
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
