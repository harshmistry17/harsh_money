"use client";

import { useState, useEffect } from "react";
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
import type { Account, TransactionType, TransactionTemplate } from "@/lib/types/transaction";
import { CATEGORIES } from "@/lib/constants";

interface TemplateFormProps {
  onSuccess: () => void;
  initialData?: TransactionTemplate;
}

export default function TemplateForm({ onSuccess, initialData }: TemplateFormProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState(initialData?.account_id || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [name, setName] = useState(initialData?.name || "");
  const [amount, setAmount] = useState(initialData?.amount.toString() || "");
  const [transactionType, setTransactionType] = useState<TransactionType>(
    initialData?.transaction_type || "spending"
  );
  const [transferAccountId, setTransferAccountId] = useState(
    initialData?.transfer_account_id || ""
  );
  const [templateCounter, setTemplateCounter] = useState(1);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchAccounts();
      if (!initialData) {
        fetchTemplateCounter();
      }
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

  const fetchTemplateCounter = async () => {
    if (!user) return;

    const { count } = await supabase
      .from("m_template")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    setTemplateCounter((count || 0) + 1);
  };

  const generateTemplateId = () => {
    const uid = String(templateCounter).padStart(3, "0");
    const categoryCode = category.charAt(0).toUpperCase();
    const nameCode = name.split(" ")[0];
    return `#${uid}${categoryCode}_${nameCode}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const template = {
      account_id: accountId,
      category,
      name,
      amount: parseFloat(amount),
      transaction_type: transactionType,
      transfer_account_id: transactionType === "transfer" ? transferAccountId : null,
    };

    if (initialData) {
      // Update existing template
      await supabase
        .from("m_template")
        .update(template)
        .eq("id", initialData.id)
        .eq("user_id", user.id);
    } else {
      // Create new template
      const templateId = generateTemplateId();
      await supabase.from("m_template").insert({
        ...template,
        template_id: templateId,
        template_name: templateId,
        user_id: user.id,
      });
    }

    onSuccess();
  };

  const availableTransferAccounts = accounts.filter((a) => a.id !== accountId);

  return (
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
          placeholder="Template name"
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

      {!initialData && category && name && (
        <div className="p-3 bg-muted rounded">
          <p className="text-xs uppercase text-muted-foreground mb-1">Preview Template ID</p>
          <p className="font-mono text-sm">{generateTemplateId()}</p>
        </div>
      )}

      <Button type="submit" className="w-full uppercase text-xs">
        {initialData ? "Update Template" : "Create Template"}
      </Button>
    </form>
  );
}
