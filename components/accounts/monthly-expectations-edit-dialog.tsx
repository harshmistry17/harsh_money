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
import { createClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/auth";

interface MonthlyExpectationsEditDialogProps {
  month: number;
  year: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function MonthlyExpectationsEditDialog({
  month,
  year,
  onClose,
  onSuccess,
}: MonthlyExpectationsEditDialogProps) {
  const [expectedSalary, setExpectedSalary] = useState("");
  const [expectedFreelancing, setExpectedFreelancing] = useState("");
  const [expectedSpending, setExpectedSpending] = useState("");
  const [loading, setLoading] = useState(true);

  const supabase = createClient();
  const user = getCurrentUser();

  useEffect(() => {
    if (user) {
      fetchExpectations();
    }
  }, []);

  const fetchExpectations = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("m_monthly_expectations")
      .select("*")
      .eq("month", month)
      .eq("year", year)
      .eq("user_id", user.id)
      .single();

    if (data) {
      setExpectedSalary(data.expected_salary.toString());
      setExpectedFreelancing(data.expected_freelancing.toString());
      setExpectedSpending(data.expected_spending.toString());
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const payload = {
      month,
      year,
      user_id: user.id,
      expected_salary: parseFloat(expectedSalary) || 0,
      expected_freelancing: parseFloat(expectedFreelancing) || 0,
      expected_spending: parseFloat(expectedSpending) || 0,
      updated_at: new Date().toISOString(),
    };

    // Upsert (insert or update)
    await supabase
      .from("m_monthly_expectations")
      .upsert(payload, { onConflict: "month,year,user_id" });

    onSuccess();
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="uppercase">
            Edit Expectations - {monthNames[month - 1]} {year}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="p-6 text-center text-muted-foreground text-sm">
            Loading...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="uppercase text-xs">Expected Salary (Previous Month)</Label>
              <Input
                type="number"
                step="0.01"
                value={expectedSalary}
                onChange={(e) => setExpectedSalary(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label className="uppercase text-xs">Expected Freelancing (Previous Month)</Label>
              <Input
                type="number"
                step="0.01"
                value={expectedFreelancing}
                onChange={(e) => setExpectedFreelancing(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label className="uppercase text-xs">Expected Spending (This Month)</Label>
              <Input
                type="number"
                step="0.01"
                value={expectedSpending}
                onChange={(e) => setExpectedSpending(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1 uppercase text-xs">
                Save Expectations
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="uppercase text-xs"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
