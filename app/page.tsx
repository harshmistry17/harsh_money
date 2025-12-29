"use client";

import { useState, useEffect } from "react";
import DashboardPageLayout from "@/components/dashboard/layout";
import DashboardChart from "@/components/dashboard/chart";
import BracketsIcon from "@/components/icons/brackets";
import { createClient } from "@/lib/supabase/client";
import DashboardStat from "@/components/dashboard/stat";
import GearIcon from "@/components/icons/gear";
import CategoryTransactions from "@/components/dashboard/category-transactions";
import type { DailyTransactionData, Transaction } from "@/lib/types/transaction";
import AuthGuard from "@/components/auth/auth-guard";
import { getCurrentUser } from "@/lib/auth";

interface Account {
  id: string;
  account_name: string;
  account_color: string;
  current_amount: number;
  account_type: "saving" | "general" | "primary" | "salary" | "offers" | "cash";
  is_archived: boolean;
}

interface AccountWithStats extends Account {
  monthlyIncome: number;
  monthlySpending: number;
}

export default function DashboardOverview() {
  const [accounts, setAccounts] = useState<AccountWithStats[]>([]);
  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchAccountsWithStats();
    }
  }, []);

  const fetchAccountsWithStats = async () => {
    if (!user) return;

    // Fetch accounts
    const { data: accountsData, error: accountsError } = await supabase
      .from("m_account")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_archived", false)
      .order("created_at", { ascending: false });

    if (accountsError || !accountsData) {
      return;
    }

    // Get current month's start and end dates
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    // Fetch daily transaction data for the current month
    const { data: dailyData, error: dailyError } = await supabase
      .from("m_transaction")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", startOfMonth)
      .lte("date", endOfMonth);

    // Calculate monthly stats for each account
    const accountsWithStats: AccountWithStats[] = accountsData.map((account) => {
      let monthlyIncome = 0;
      let monthlySpending = 0;

      if (!dailyError && dailyData) {
        dailyData.forEach((day: DailyTransactionData) => {
          const transactions = day.transaction_data as Transaction[];

          transactions.forEach((transaction) => {
            if (transaction.account_id === account.id) {
              if (transaction.transaction_type === "income") {
                monthlyIncome += transaction.amount;
              } else if (transaction.transaction_type === "spending") {
                monthlySpending += transaction.amount;
              }
            }
          });
        });
      }

      return {
        ...account,
        monthlyIncome,
        monthlySpending,
      };
    });

    setAccounts(accountsWithStats);
  };

  // Filter out saving accounts
  const displayAccounts = accounts.filter(account => account.account_type !== "saving");

  return (
    <AuthGuard>
      <DashboardPageLayout
        header={{
          title: "Dashboard",
          description: "Welcome to your financial dashboard overview.",
          icon: BracketsIcon,
        }}
      >
        {/* Account Cards - 5 per row (excluding saving accounts) */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-6">
          {displayAccounts.length === 0 ? (
            <div className="col-span-full text-center text-muted-foreground py-8">
              No accounts yet. Create your first account in the Accounts page!
            </div>
          ) : (
            displayAccounts.map((account) => {
              const netFlow = account.monthlyIncome - account.monthlySpending;
              const direction = netFlow >= 0 ? "up" : "down";
              const intent = netFlow >= 0 ? "positive" : "negative";

              return (
                <DashboardStat
                  key={account.id}
                  label={account.account_name}
                  value={`₹${account.current_amount.toFixed(2)}`}
                  description={account.account_type.toUpperCase()}
                  icon={GearIcon}
                  intent={intent}
                  direction={(account.monthlyIncome > 0 || account.monthlySpending > 0) ? direction : undefined}
                  tag={netFlow !== 0 ? `${netFlow >= 0 ? "+" : ""}₹${Math.abs(netFlow).toFixed(0)}` : undefined}
                  accountColor={account.account_color}
                />
              );
            })
          )}
        </div>

        {/* Chart and Category Transactions - 75% / 25% split */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          <div className="lg:col-span-3">
            <DashboardChart />
          </div>
          <div className="lg:col-span-1">
            <CategoryTransactions />
          </div>
        </div>
      </DashboardPageLayout>
    </AuthGuard>
  );
}
