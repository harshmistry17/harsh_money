"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import type { Account, TransactionType } from "@/lib/types/transaction";
import { CATEGORIES } from "@/lib/constants";
import { getCurrentUser } from "@/lib/auth";

interface TransactionFormProps {
  onSubmit: () => void;
}

export default function TransactionForm({ onSubmit }: TransactionFormProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState("");
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [transactionType, setTransactionType] = useState<TransactionType>("spending");
  const [transferAccountId, setTransferAccountId] = useState("");

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchAccounts();
    }
  }, []);

  const fetchAccounts = async () => {
    if (!user) return;

    const { data} = await supabase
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

    const transaction = {
      id: crypto.randomUUID(),
      name,
      amount: parseFloat(amount),
      account_id: accountId,
      category,
      transaction_type: transactionType,
      transfer_account_id: transactionType === "transfer" ? transferAccountId : undefined,
      timestamp: new Date().toISOString(),
    };

    // Fetch existing data for the date
    const { data: existingData } = await supabase
      .from("m_transaction")
      .select("*")
      .eq("date", date)
      .eq("user_id", user.id)
      .single();

    if (existingData) {
      // Update existing record
      const updatedTransactions = [...existingData.transaction_data, transaction];
      await supabase
        .from("m_transaction")
        .update({
          transaction_data: updatedTransactions,
          updated_at: new Date().toISOString(),
        })
        .eq("date", date)
        .eq("user_id", user.id);
    } else {
      // Create new record
      await supabase.from("m_transaction").insert({
        date,
        transaction_data: [transaction],
        user_id: user.id,
      });
    }

    // Update account balances
    const selectedAccount = accounts.find((a) => a.id === accountId);
    if (selectedAccount) {
      let newAmount = selectedAccount.current_amount;

      if (transactionType === "income") {
        newAmount += parseFloat(amount);
      } else if (transactionType === "spending") {
        newAmount -= parseFloat(amount);
      } else if (transactionType === "transfer") {
        newAmount -= parseFloat(amount);

        // Update transfer account
        const transferAccount = accounts.find((a) => a.id === transferAccountId);
        if (transferAccount) {
          await supabase
            .from("m_account")
            .update({ current_amount: transferAccount.current_amount + parseFloat(amount) })
            .eq("id", transferAccountId)
            .eq("user_id", user.id);
        }
      }

      await supabase
        .from("m_account")
        .update({ current_amount: newAmount })
        .eq("id", accountId)
        .eq("user_id", user.id);
    }

    // Reset form
    setName("");
    setAmount("");
    setCategory("");
    setTransactionType("spending");
    setTransferAccountId("");

    onSubmit();
  };

  const availableTransferAccounts = accounts.filter((a) => a.id !== accountId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="uppercase text-sm">Add Transaction</CardTitle>
      </CardHeader>
      <CardContent>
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
            <Label className="uppercase text-xs">Date</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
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

          <Button type="submit" className="w-full uppercase text-xs">
            Add Transaction
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
