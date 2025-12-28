"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, CheckCircle } from "lucide-react";
import type { FixedTransaction, Account } from "@/lib/types/fixed-transaction";

interface FixedTransactionCardsProps {
  transactions: FixedTransaction[];
  accounts: Account[];
  onEdit: (transaction: FixedTransaction) => void;
  onDelete: (transactionId: string) => void;
  onMarkNow: (transaction: FixedTransaction) => void;
}

export default function FixedTransactionCards({
  transactions,
  accounts,
  onEdit,
  onDelete,
  onMarkNow,
}: FixedTransactionCardsProps) {
  const getAccountColor = (accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    return account?.account_color || "#3b82f6";
  };

  const calculateTimeLeft = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: "Overdue", color: "text-red-600" };
    } else if (diffDays === 0) {
      return { text: "Today", color: "text-orange-600" };
    } else if (diffDays === 1) {
      return { text: "Tomorrow", color: "text-yellow-600" };
    } else if (diffDays <= 7) {
      return { text: `${diffDays} days`, color: "text-blue-600" };
    } else if (diffDays <= 30) {
      return { text: `${Math.floor(diffDays / 7)} weeks`, color: "text-gray-600" };
    } else {
      return { text: `${Math.floor(diffDays / 30)} months`, color: "text-gray-500" };
    }
  };

  const formatDate = (date: string, recurrence: string) => {
    const d = new Date(date);
    const day = d.getDate();
    const month = d.toLocaleDateString("en-US", { month: "short" });
    const year = d.getFullYear();

    return `${day} ${month} ${year} (${recurrence})`;
  };

  return (
    <div className="space-y-3">
      {transactions.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground text-sm">
            No fixed transactions yet
          </CardContent>
        </Card>
      ) : (
        transactions.map((transaction) => {
          const timeLeft = calculateTimeLeft(transaction.next_due_date);

          return (
            <Card key={transaction.id} className="relative overflow-hidden">
              {/* Color strip */}
              <div
                className="absolute left-0 top-0 h-full w-1"
                style={{ backgroundColor: getAccountColor(transaction.account_id) }}
              />

              <CardHeader className="pl-6 pr-4 pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-sm">{transaction.name}</h3>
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
                    </div>
                  </div>

                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onMarkNow(transaction)}
                      className="h-7 w-7"
                      title="Mark as done now"
                    >
                      <CheckCircle className="size-3 text-green-600" />
                    </Button>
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
                </div>
              </CardHeader>

              <CardContent className="pl-6 pr-4 pb-3">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-display font-medium">
                      ₹{transaction.amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(transaction.next_due_date, transaction.recurrence)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className={`text-sm font-medium ${timeLeft.color}`}>{timeLeft.text}</p>
                    <p className="text-xs text-muted-foreground">due</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
