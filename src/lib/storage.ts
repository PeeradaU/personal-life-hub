import { CategoryGroup, HubData } from "@/types/hub";

const STORAGE_KEY = "personal-life-hub-v2";

export const DEFAULT_EXPENSE_GROUPS: CategoryGroup[] = [
  {
    main: "Food & Dining",
    subs: [
      "Personal Meals",
      "Family Meals",
      "Family Feast (Big Meal)",
      "Cafe / Snacks / Drinks",
    ],
  },
  {
    main: "Family & Housing",
    subs: [
      "Rent / Mortgage / Common Fee",
      "Water / Electricity / Home Internet",
      "Parents' Mobile Plan",
    ],
  },
  {
    main: "Personal & Self-Care",
    subs: [
      "Personal Mobile Plan",
      "Clothing & Shopping",
      "Self-Care (Laser / Skincare)",
      "Medical / Pharmacy / Checkup",
    ],
  },
  {
    main: "Transport & Travel",
    subs: [
      "Commute (BTS / Fuel / Grab)",
      "Travel / Accommodation / Leisure",
    ],
  },
  {
    main: "Study & Teaching",
    subs: [
      "Tuition / Online Courses / Books",
      "Teaching Supplies / Materials",
    ],
  },
  {
    main: "Finance & Subscriptions",
    subs: [
      "Insurance (Life / Health / Car)",
      "Subscriptions (Netflix, iCloud, AI)",
      "Tax / Social Security",
    ],
  },
  {
    main: "Social & Others",
    subs: ["Gifts / Donations / Merit", "Other Expenses"],
  },
];

export const DEFAULT_INCOME_GROUPS: CategoryGroup[] = [
  {
    main: "Main Job",
    subs: ["Salary", "Bonus / OT"],
  },
  {
    main: "Side Hustle & Teaching",
    subs: ["Tutoring / Teaching", "Freelance / Ad-hoc"],
  },
  {
    main: "Investment & Others",
    subs: ["Dividends / Interest", "Cashback / Other Income"],
  },
];

export const INITIAL_HUB_DATA: HubData = {
  accounts: [
    { id: "kbank-1", name: "KBank 1 (House Expenses)", shortName: "KBANK 1", balance: 7962.39, type: "bank" },
    { id: "kbank-2", name: "KBank 2 (Personal)", shortName: "KBANK 2", balance: 6453.87, type: "bank" },
    { id: "krungsri", name: "Krungsri (Mom's Account)", shortName: "KRUNGSRI", balance: 54673.31, type: "bank" },
    { id: "kept", name: "KEPT (Savings)", shortName: "KEPT", balance: 193058.81, type: "savings" },
    { id: "dime", name: "Dime (Investment)", shortName: "DIME", balance: 0, type: "investment" },
    { id: "external", name: "External / Gold", shortName: "EXTERNAL", balance: 0, type: "investment" },
  ],
  expenseCategoryGroups: DEFAULT_EXPENSE_GROUPS,
  incomeCategoryGroups: DEFAULT_INCOME_GROUPS,
  transactions: [],
  events: [],
  todos: [],
};

export function loadHubData(): HubData {
  if (typeof window === "undefined") return INITIAL_HUB_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_HUB_DATA;
    return JSON.parse(raw) as HubData;
  } catch {
    return INITIAL_HUB_DATA;
  }
}

export function saveHubData(data: HubData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}
