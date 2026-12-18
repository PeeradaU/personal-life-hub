export type AccountId =
  | "kbank-1"
  | "kbank-2"
  | "krungsri"
  | "kept"
  | "dime"
  | "external";

export interface Account {
  id: AccountId;
  name: string;
  shortName: string;
  balance: number;
  type: "bank" | "savings" | "investment";
}

export type TransactionType = "income" | "expense" | "transfer" | "investment";

export type InvestmentAssetType =
  | "Stocks"
  | "Mutual Funds"
  | "Gold"
  | "Savings / Other";

export interface CategoryGroup {
  main: string;
  subs: string[];
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  amount: number;
  accountId: AccountId;
  toAccountId?: AccountId; // For transfer
  mainCategory?: string;
  category: string; // Subcategory
  assetType?: InvestmentAssetType; // For investment
  isDime?: boolean; // For investment (in Dime vs external)
  note: string;
}

export type ScheduleCategory = "study" | "work" | "teaching" | "personal";

export interface ScheduleEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: ScheduleCategory;
  people: string;
  details: string;
}

export type TodoStatus = "todo" | "doing" | "done";

export interface TodoItem {
  id: string;
  title: string;
  category: ScheduleCategory;
  deadline: string; // YYYY-MM-DD
  doDate: string; // YYYY-MM-DD
  status: TodoStatus;
  notes: string;
  people?: string;
}

export interface HubData {
  accounts: Account[];
  transactions: Transaction[];
  expenseCategoryGroups: CategoryGroup[];
  incomeCategoryGroups: CategoryGroup[];
  events: ScheduleEvent[];
  todos: TodoItem[];
}
