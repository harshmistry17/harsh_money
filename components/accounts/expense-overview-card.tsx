"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import type { ExpenseOverviewData } from "@/lib/types/expense-overview";

interface ExpenseOverviewCardProps {
  data: ExpenseOverviewData;
  onEdit: () => void;
}

export default function ExpenseOverviewCard({ data, onEdit }: ExpenseOverviewCardProps) {
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getPercentageColor = (percentage: number) => {
    if (percentage > 0) return "text-red-600";
    if (percentage < 0) return "text-green-600";
    return "text-muted-foreground";
  };

  const getDifferenceColor = (predicted: number, actual: number) => {
    const diff = actual - predicted;
    if (diff > 0) return "text-green-600"; // Earned/saved more than predicted
    if (diff < 0) return "text-red-600"; // Spent more than predicted
    return "text-muted-foreground";
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-medium uppercase">
            {monthNames[data.month - 1]} {data.year}
          </h3>
          <div className="flex gap-2 items-center">
            <Button
              size="icon"
              variant="ghost"
              onClick={onEdit}
              className="h-7 w-7"
            >
              <Edit className="size-3" />
            </Button>
            <Badge variant={data.isFutureMonth ? "default" : "secondary"} className="text-xs">
              {data.isFutureMonth ? "Future" : "Current"}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Account Status */}
        <div>
          <p className="text-xs uppercase text-muted-foreground mb-1">Accounts Total</p>
          <p className="text-lg font-semibold">{formatAmount(data.accountsTotal)}</p>
          <p className="text-xs text-muted-foreground">Excluding Cash & Insurance</p>
        </div>

        {/* Expected Values */}
        <div className="grid grid-cols-3 gap-2">
          <div>
            <p className="text-xs uppercase text-muted-foreground mb-1">Expected Salary</p>
            <p className="text-sm font-medium">{formatAmount(data.expectedSalary)}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-muted-foreground mb-1">Expected Freelancing</p>
            <p className="text-sm font-medium">{formatAmount(data.expectedFreelancing)}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-muted-foreground mb-1">Expected Spending</p>
            <p className="text-sm font-medium">{formatAmount(data.expectedSpending)}</p>
          </div>
        </div>

        {/* Category-wise Transactions */}
        <div className="pt-3 border-t">
          <p className="text-xs uppercase text-muted-foreground mb-3">Category-wise Transactions</p>

          {/* Spending */}
          {data.categoryWiseSpending.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-medium text-muted-foreground mb-2">Spending</p>
              <div className="space-y-1">
                {data.categoryWiseSpending.map((cat) => (
                  <div key={cat.category} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{cat.category}</span>
                    <span className="font-medium text-red-600">{formatAmount(cat.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Income */}
          {data.categoryWiseIncome.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Income</p>
              <div className="space-y-1">
                {data.categoryWiseIncome.map((cat) => (
                  <div key={cat.category} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{cat.category}</span>
                    <span className="font-medium text-green-600">{formatAmount(cat.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.categoryWiseSpending.length === 0 && data.categoryWiseIncome.length === 0 && (
            <p className="text-xs text-muted-foreground">No transactions for this month</p>
          )}
        </div>

        {/* Previous Month Closing Balances */}
        <div className="pt-3 border-t">
          <p className="text-xs uppercase text-muted-foreground mb-3">Previous Month Closing</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs uppercase text-muted-foreground mb-1">Closing Balance</p>
              <p className="text-sm font-semibold">{formatAmount(data.previousMonthClosingBalance)}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground mb-1">With Freelancing</p>
              <p className="text-sm font-semibold">{formatAmount(data.previousMonthClosingBalanceWithFreelancing)}</p>
            </div>
          </div>
        </div>

        {/* Balance Calculations */}
        <div className="pt-3 border-t space-y-3">
          <p className="text-xs uppercase text-muted-foreground mb-2">Balance Calculations</p>

          <div className="grid grid-cols-2 gap-3">
            {/* Balance After Spending Column */}
            <div className="space-y-2">
              <div>
                <p className="text-xs uppercase text-muted-foreground mb-1">
                  {data.isFutureMonth ? "Balance After Spending" : "Actual Balance"}
                </p>
                <p className="text-base font-semibold">{formatAmount(data.balanceAfterSpending)}</p>
                <p className="text-xs text-muted-foreground">With Salary Only</p>
              </div>

              {!data.isFutureMonth && (
                <div>
                  <p className="text-xs uppercase text-muted-foreground mb-1">Predicted Balance</p>
                  <p className="text-base font-semibold">{formatAmount(data.predictedBalanceAfterSpending)}</p>
                  <p className={`text-xs font-medium ${getDifferenceColor(data.predictedBalanceAfterSpending, data.balanceAfterSpending)}`}>
                    {data.balanceAfterSpending > data.predictedBalanceAfterSpending ? "↑" : "↓"}
                    {formatAmount(Math.abs(data.balanceAfterSpending - data.predictedBalanceAfterSpending))} diff
                  </p>
                </div>
              )}
            </div>

            {/* Balance with Freelancing Column */}
            <div className="space-y-2">
              <div>
                <p className="text-xs uppercase text-muted-foreground mb-1">
                  {data.isFutureMonth ? "Balance with Freelancing" : "Actual Balance"}
                </p>
                <p className="text-base font-semibold">{formatAmount(data.balanceAfterSpendingWithFreelancing)}</p>
                <p className="text-xs text-muted-foreground">Salary + Freelancing</p>
              </div>

              {!data.isFutureMonth && (
                <div>
                  <p className="text-xs uppercase text-muted-foreground mb-1">Predicted Balance</p>
                  <p className="text-base font-semibold">{formatAmount(data.predictedBalanceWithFreelancing)}</p>
                  <p className={`text-xs font-medium ${getDifferenceColor(data.predictedBalanceWithFreelancing, data.balanceAfterSpendingWithFreelancing)}`}>
                    {data.balanceAfterSpendingWithFreelancing > data.predictedBalanceWithFreelancing ? "↑" : "↓"}
                    {formatAmount(Math.abs(data.balanceAfterSpendingWithFreelancing - data.predictedBalanceWithFreelancing))} diff
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Spending Difference */}
        {!data.isFutureMonth && (
          <div className="pt-3 border-t">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs uppercase text-muted-foreground mb-1">Actual Spending</p>
                <p className="text-base font-semibold">{formatAmount(data.actualSpending)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase text-muted-foreground mb-1">Difference</p>
                <p className={`text-base font-semibold ${getPercentageColor(data.percentageDifference)}`}>
                  {data.percentageDifference > 0 ? '+' : ''}{data.percentageDifference.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
