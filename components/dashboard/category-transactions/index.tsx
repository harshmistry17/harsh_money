"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/client";
import { Bullet } from "@/components/ui/bullet";
import type { Transaction } from "@/lib/types/transaction";
import { getCurrentUser } from "@/lib/auth";

type TimePeriod = "week" | "month" | "year";

interface CategoryData {
  category: string;
  spending: number;
  income: number;
}

export default function CategoryTransactions() {
  const [activeTab, setActiveTab] = useState<TimePeriod>("week");
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchCategoryData();
    }
  }, [activeTab]);

  const fetchCategoryData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const now = new Date();
      let startDate: string;
      let endDate: string;

      // Calculate date range based on selected period
      if (activeTab === "week") {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - 6);
        startDate = weekStart.toISOString().split("T")[0];
        endDate = now.toISOString().split("T")[0];
      } else if (activeTab === "month") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0];
      } else {
        // year
        startDate = new Date(now.getFullYear(), 0, 1).toISOString().split("T")[0];
        endDate = new Date(now.getFullYear(), 11, 31).toISOString().split("T")[0];
      }

      // Fetch transactions for the period
      const { data: transactionsData } = await supabase
        .from("m_transaction")
        .select("*")
        .eq("user_id", user.id)
        .gte("date", startDate)
        .lte("date", endDate);

      // Flatten and process transactions
      const allTransactions = transactionsData?.flatMap(day => day.transaction_data || []) ?? [];

      // Group by category
      const categoryMap: { [key: string]: CategoryData } = {};

      allTransactions.forEach((txn: Transaction) => {
        if (txn.transaction_type === "transfer") return;

        if (!categoryMap[txn.category]) {
          categoryMap[txn.category] = {
            category: txn.category,
            spending: 0,
            income: 0,
          };
        }

        if (txn.transaction_type === "spending") {
          categoryMap[txn.category].spending += txn.amount;
        } else if (txn.transaction_type === "income") {
          categoryMap[txn.category].income += txn.amount;
        }
      });

      // Convert to array and sort by total transaction amount
      const categoryArray = Object.values(categoryMap).sort((a, b) => {
        const totalA = a.spending + a.income;
        const totalB = b.spending + b.income;
        return totalB - totalA;
      });

      setCategoryData(categoryArray);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching category data:", error);
      setLoading(false);
    }
  };

  const handleTabChange = (value: string) => {
    if (value === "week" || value === "month" || value === "year") {
      setActiveTab(value as TimePeriod);
    }
  };

  const formatAmount = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return `₹${amount.toFixed(0)}`;
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2.5 text-sm uppercase">
          <Bullet />
          Categories
        </CardTitle>
      </CardHeader>

      <CardContent>
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="w-full grid grid-cols-3 mb-4">
            <TabsTrigger value="week" className="text-xs">WEEK</TabsTrigger>
            <TabsTrigger value="month" className="text-xs">MONTH</TabsTrigger>
            <TabsTrigger value="year" className="text-xs">YEAR</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-3 mt-0">
            {loading ? (
              <div className="text-center text-muted-foreground text-xs py-4">
                Loading...
              </div>
            ) : categoryData.length === 0 ? (
              <div className="text-center text-muted-foreground text-xs py-4">
                No transactions for this period
              </div>
            ) : (
              <div className="space-y-3">
                {categoryData.map((cat) => (
                  <div key={cat.category} className="space-y-1">
                    <p className="text-xs font-medium uppercase text-muted-foreground">
                      {cat.category}
                    </p>
                    <div className="space-y-0.5">
                      {cat.spending > 0 && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Spending</span>
                          <span className="font-medium text-destructive">
                            {formatAmount(cat.spending)}
                          </span>
                        </div>
                      )}
                      {cat.income > 0 && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Income</span>
                          <span className="font-medium text-success">
                            {formatAmount(cat.income)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
