"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ExpenseOverviewCard from "./expense-overview-card";
import MonthlyExpectationsEditDialog from "./monthly-expectations-edit-dialog";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";
import type { ExpenseOverviewData, CategoryWiseAmount } from "@/lib/types/expense-overview";

interface ExpenseOverviewCarouselProps {
  refreshTrigger?: number; // Timestamp to trigger refresh
}

export default function ExpenseOverviewCarousel({ refreshTrigger }: ExpenseOverviewCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [overviewData, setOverviewData] = useState<ExpenseOverviewData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMonth, setEditingMonth] = useState<{ month: number; year: number } | null>(null);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchOverviewData();
    }
  }, [refreshTrigger]); // Re-run when refreshTrigger changes

  const fetchOverviewData = async () => {
    if (!user) return;

    try {
      const monthsData: ExpenseOverviewData[] = [];

      // Dynamic date range: Start 3 months before current month for context
      const currentDate = new Date();
      const currentMonth = currentDate.getMonth() + 1;
      const currentYear = currentDate.getFullYear();

      // Start 3 months before current month (shows 3 past + current + 8 future = 12 total)
      const startDate = new Date(currentYear, currentDate.getMonth() - 3, 1);
      let currentMonthIndex = -1;

      // First pass: collect data for all months and ensure records exist
      for (let i = 0; i < 12; i++) {
        const targetDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
        const month = targetDate.getMonth() + 1;
        const year = targetDate.getFullYear();

        // Determine if this is a future month
        const isFutureMonth = year > currentYear || (year === currentYear && month > currentMonth);

        // Track the index of the current month
        if (month === currentMonth && year === currentYear) {
          currentMonthIndex = i;
        }

        // Fetch existing expectations or create if doesn't exist
        let { data: expectationsData, error: fetchError } = await supabase
          .from("m_monthly_expectations")
          .select("*")
          .eq("month", month)
          .eq("year", year)
          .eq("user_id", user.id)
          .single();

        // If record doesn't exist, create it with default values
        if (!expectationsData && fetchError?.code === 'PGRST116') {
          const { data: newRecord, error: insertError } = await supabase
            .from("m_monthly_expectations")
            .insert({
              month,
              year,
              user_id: user.id,
              expected_salary: 0,
              expected_freelancing: 0,
              expected_spending: 0,
              is_future_month: isFutureMonth,
            })
            .select()
            .single();

          if (insertError) {
            console.error(`Error inserting month ${month}/${year}:`, insertError);
            continue; // Skip this month if there's an error
          }

          expectationsData = newRecord;
        } else if (fetchError) {
          console.error(`Error fetching month ${month}/${year}:`, fetchError);
          continue;
        }

        if (!expectationsData) {
          console.warn(`No data returned for month ${month}/${year}`);
          continue;
        }

        // Fetch accounts (excluding cash and insurance)
        const { data: accountsData } = await supabase
          .from("m_account")
          .select("*")
          .eq("user_id", user.id)
          .not("account_type", "in", '("cash","insurance")');

        const accountsTotal = accountsData?.reduce((sum, acc) => sum + (acc.current_amount ?? 0), 0) ?? 0;

        // Fetch transactions for the month
        const startDateStr = `${year}-${String(month).padStart(2, '0')}-01`;
        const endDate = new Date(year, month, 0);
        const endDateStr = `${year}-${String(month).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;

        const { data: transactionsData } = await supabase
          .from("m_transaction")
          .select("*")
          .eq("user_id", user.id)
          .gte("date", startDateStr)
          .lte("date", endDateStr);

        // Flatten transactions
        const allTransactions = transactionsData?.flatMap(day => day.transaction_data || []) ?? [];

        // Filter out transfers and calculate category-wise amounts
        const categoryWiseSpending: { [key: string]: number } = {};
        const categoryWiseIncome: { [key: string]: number } = {};
        let freelancingAmount = 0;

        allTransactions.forEach(txn => {
          if (txn.transaction_type === "transfer") return;

          if (txn.transaction_type === "spending") {
            categoryWiseSpending[txn.category] = (categoryWiseSpending[txn.category] || 0) + txn.amount;
          } else if (txn.transaction_type === "income") {
            categoryWiseIncome[txn.category] = (categoryWiseIncome[txn.category] || 0) + txn.amount;
            if (txn.category.toLowerCase() === "freelancing") {
              freelancingAmount += txn.amount;
            }
          }
        });

        const categoryWiseSpendingArray: CategoryWiseAmount[] = Object.entries(categoryWiseSpending).map(([category, amount]) => ({
          category,
          amount,
        }));

        const categoryWiseIncomeArray: CategoryWiseAmount[] = Object.entries(categoryWiseIncome).map(([category, amount]) => ({
          category,
          amount,
        }));

        const actualSpending = Object.values(categoryWiseSpending).reduce((sum, val) => sum + val, 0);

        // Calculate expected values
        const expectedSalary = expectationsData?.expected_salary ?? 0;
        const expectedFreelancing = expectationsData?.expected_freelancing ?? 0;
        const expectedSpending = expectationsData?.expected_spending ?? 0;

        // Calculate percentage difference
        const percentageDifference = expectedSpending > 0
          ? ((actualSpending - expectedSpending) / expectedSpending) * 100
          : 0;

        // Temporary placeholder values - will be calculated in second pass
        monthsData.push({
          month,
          year,
          accountsTotal,
          expectedSalary,
          expectedFreelancing,
          expectedSpending,
          categoryWiseSpending: categoryWiseSpendingArray,
          categoryWiseIncome: categoryWiseIncomeArray,
          balanceAfterSpending: expectationsData?.balance_after_spending ?? 0,
          balanceAfterSpendingWithFreelancing: expectationsData?.balance_with_freelancing ?? 0,
          percentageDifference,
          actualSpending,
          previousMonthClosingBalance: expectationsData?.previous_month_closing_balance ?? 0,
          previousMonthClosingBalanceWithFreelancing: expectationsData?.previous_month_closing_balance_with_freelancing ?? 0,
          predictedBalanceAfterSpending: expectationsData?.predicted_balance_after_spending ?? 0,
          predictedBalanceWithFreelancing: expectationsData?.predicted_balance_with_freelancing ?? 0,
          isFutureMonth,
        });
      }

      // Second pass: calculate balances with previous month's data and save to database
      for (let i = 0; i < monthsData.length; i++) {
        const currentMonthData = monthsData[i];
        const previousMonthData = i > 0 ? monthsData[i - 1] : null;

        // Get previous month's closing balances
        const previousMonthClosingBalance = previousMonthData?.balanceAfterSpending ?? currentMonthData.accountsTotal;
        const previousMonthClosingBalanceWithFreelancing = previousMonthData?.balanceAfterSpendingWithFreelancing ?? currentMonthData.accountsTotal;

        let balanceAfterSpending: number;
        let balanceAfterSpendingWithFreelancing: number;
        let predictedBalanceAfterSpending: number;
        let predictedBalanceWithFreelancing: number;

        if (currentMonthData.isFutureMonth) {
          // Future month: use predicted formula
          predictedBalanceAfterSpending = previousMonthClosingBalance + currentMonthData.expectedSalary - currentMonthData.expectedSpending;
          predictedBalanceWithFreelancing = previousMonthClosingBalanceWithFreelancing + currentMonthData.expectedSalary + currentMonthData.expectedFreelancing - currentMonthData.expectedSpending;

          // Set actual balances same as predicted for future months
          balanceAfterSpending = predictedBalanceAfterSpending;
          balanceAfterSpendingWithFreelancing = predictedBalanceWithFreelancing;
        } else {
          // Current or past month: use actual formula
          const freelancingAmount = currentMonthData.categoryWiseIncome
            .filter(cat => cat.category.toLowerCase() === "freelancing")
            .reduce((sum, cat) => sum + cat.amount, 0);

          balanceAfterSpending = currentMonthData.accountsTotal - currentMonthData.actualSpending + currentMonthData.expectedSalary - freelancingAmount;
          balanceAfterSpendingWithFreelancing = currentMonthData.accountsTotal - currentMonthData.actualSpending + currentMonthData.expectedSalary + currentMonthData.expectedFreelancing - freelancingAmount;

          // Calculate predicted values using expected spending
          predictedBalanceAfterSpending = previousMonthClosingBalance + currentMonthData.expectedSalary - currentMonthData.expectedSpending;
          predictedBalanceWithFreelancing = previousMonthClosingBalanceWithFreelancing + currentMonthData.expectedSalary + currentMonthData.expectedFreelancing - currentMonthData.expectedSpending;
        }

        // Update the month data in memory
        monthsData[i] = {
          ...currentMonthData,
          balanceAfterSpending,
          balanceAfterSpendingWithFreelancing,
          previousMonthClosingBalance,
          previousMonthClosingBalanceWithFreelancing,
          predictedBalanceAfterSpending,
          predictedBalanceWithFreelancing,
        };

        // Save calculated values to database
        await supabase
          .from("m_monthly_expectations")
          .update({
            previous_month_closing_balance: previousMonthClosingBalance,
            previous_month_closing_balance_with_freelancing: previousMonthClosingBalanceWithFreelancing,
            balance_after_spending: balanceAfterSpending,
            balance_with_freelancing: balanceAfterSpendingWithFreelancing,
            predicted_balance_after_spending: predictedBalanceAfterSpending,
            predicted_balance_with_freelancing: predictedBalanceWithFreelancing,
            total_spending: currentMonthData.actualSpending,
            is_future_month: currentMonthData.isFutureMonth,
            updated_at: new Date().toISOString(),
          })
          .eq("month", currentMonthData.month)
          .eq("year", currentMonthData.year)
          .eq("user_id", user.id);
      }

      setOverviewData(monthsData);
      // Set current month as active, or default to first month if current month is not in the range
      setCurrentIndex(currentMonthIndex >= 0 ? currentMonthIndex : 0);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching overview data:", error);
      setLoading(false);
    }
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : overviewData.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < overviewData.length - 1 ? prev + 1 : 0));
  };

  const handleEdit = () => {
    const currentData = overviewData[currentIndex];
    // Edit expectations for the current month being displayed
    setEditingMonth({ month: currentData.month, year: currentData.year });
  };

  const handleEditSuccess = () => {
    setEditingMonth(null);
    fetchOverviewData();
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground text-sm">
          Loading overview...
        </CardContent>
      </Card>
    );
  }

  if (overviewData.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground text-sm">
          No overview data available
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="relative">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-sm font-medium uppercase text-muted-foreground">
          Expense Overview
        </h2>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="outline"
            onClick={handlePrevious}
            className="h-7 w-7"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={handleNext}
            className="h-7 w-7"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <ExpenseOverviewCard data={overviewData[currentIndex]} onEdit={handleEdit} />

      <div className="mt-3 flex justify-center gap-1">
        {overviewData.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-1.5 rounded-full transition-all ${
              index === currentIndex ? "w-6 bg-primary" : "w-1.5 bg-muted"
            }`}
          />
        ))}
      </div>

      {/* Edit Dialog */}
      {editingMonth && (
        <MonthlyExpectationsEditDialog
          month={editingMonth.month}
          year={editingMonth.year}
          onClose={() => setEditingMonth(null)}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
}
