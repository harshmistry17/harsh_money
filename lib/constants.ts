export const CATEGORIES = [
  "Food",
  "Rent",
  "Travel",
  "Gift",
  "Transfer",
  "Insurance",
  "Salary",
  "Shopping",
  "Entertainment",
  "Bills",
  "Health",
  "Personal Care",
  "Freelancing",
  "Other",
  "Misc",
] as const;

export type Category = typeof CATEGORIES[number];
