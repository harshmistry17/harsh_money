"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Edit, Trash2 } from "lucide-react";
import type { Transaction, Account } from "@/lib/types/transaction";

interface TransactionsTableProps {
  transactions: Transaction[];
  accounts: Account[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transactionId: string) => void;
}

export default function TransactionsTable({
  transactions,
  accounts,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [accountFilter, setAccountFilter] = useState<string>("all");

  const filteredTransactions = useMemo(() => {
  const query = searchQuery.toLowerCase().trim();

  return transactions.filter((transaction) => {
    const accountName =
      accounts.find((a) => a.id === transaction.account_id)?.account_name ?? "";

    const searchableText = [
      transaction.name,
      transaction.category,
      accountName,
      transaction.amount.toString(), // 👈 amount search
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(query);

    const matchesType =
      typeFilter === "all" ||
      transaction.transaction_type === typeFilter;

    const matchesAccount =
      accountFilter === "all" ||
      transaction.account_id === accountFilter;

    return matchesSearch && matchesType && matchesAccount;
  });
}, [transactions, accounts, searchQuery, typeFilter, accountFilter]);


  const getAccountName = (accountId: string) =>
    accounts.find((a) => a.id === accountId)?.account_name || "Unknown";

  const getAccountColor = (accountId: string) =>
    accounts.find((a) => a.id === accountId)?.account_color || "#3b82f6";

  return (
    <Card className="h-fit">
      {/* ===== Header ===== */}
      <CardHeader>
        <CardTitle className="uppercase text-sm">
          Transactions
        </CardTitle>
      </CardHeader>

      {/* ===== Content ===== */}
      <CardContent className="space-y-4">

        {/* Search & Filters */}
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-xs text-sm"
          />

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="spending">Spending</SelectItem>
              <SelectItem value="transfer">Transfer</SelectItem>
            </SelectContent>
          </Select>

          <Select value={accountFilter} onValueChange={setAccountFilter}>
            <SelectTrigger className="w-40 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accounts</SelectItem>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.account_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        {filteredTransactions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 text-sm">
            No transactions found
          </p>
        ) : (
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">No</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredTransactions.map((transaction, index) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="text-xs text-muted-foreground">
                      {index + 1}
                    </TableCell>

                    <TableCell>
                      <p className="text-sm font-medium">
                        {transaction.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {transaction.category}
                      </p>
                    </TableCell>

                    <TableCell className="font-mono">
                      <span
                        className={
                          transaction.transaction_type === "income"
                            ? "text-green-600"
                            : transaction.transaction_type === "spending"
                            ? "text-red-600"
                            : ""
                        }
                      >
                        {transaction.transaction_type === "income" ? "+" : "-"}₹
                        {transaction.amount.toFixed(2)}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: getAccountColor(
                              transaction.account_id
                            ),
                          }}
                        />
                        <span className="text-sm">
                          {getAccountName(transaction.account_id)}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          transaction.transaction_type === "income"
                            ? "default"
                            : transaction.transaction_type === "spending"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {transaction.transaction_type}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onEdit(transaction)}
                          className="h-7 w-7"
                        >
                          <Edit className="size-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onDelete(transaction.id)}
                          className="h-7 w-7"
                        >
                          <Trash2 className="size-3 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
