export interface MonthlyExpectation {
  id: string;
  month: number;
  year: number;
  expected_salary: number;
  expected_freelancing: number;
  expected_spending: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryWiseAmount {
  category: string;
  amount: number;
}

export interface ExpenseOverviewData {
  month: number;
  year: number;
  accountsTotal: number;
  expectedSalary: number;
  expectedFreelancing: number;
  expectedSpending: number;
  categoryWiseSpending: CategoryWiseAmount[];
  categoryWiseIncome: CategoryWiseAmount[];
  balanceAfterSpending: number;
  balanceAfterSpendingWithFreelancing: number;
  percentageDifference: number;
  actualSpending: number;
  previousMonthClosingBalance: number;
  previousMonthClosingBalanceWithFreelancing: number;
  predictedBalanceAfterSpending: number;
  predictedBalanceWithFreelancing: number;
  isFutureMonth: boolean;
}
