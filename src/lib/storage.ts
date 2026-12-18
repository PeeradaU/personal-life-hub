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
    { id: "kbank-1", name: "KBank (Account 1 - Spending)", shortName: "KBANK 1", balance: 24500, type: "bank" },
    { id: "kbank-2", name: "KBank (Account 2 - Reserve)", shortName: "KBANK 2", balance: 35000, type: "bank" },
    { id: "krungsri", name: "Krungsri (Salary / General)", shortName: "KRUNGSRI", balance: 18200, type: "bank" },
    { id: "kept", name: "KEPT (Savings)", shortName: "KEPT", balance: 62000, type: "savings" },
    { id: "dime", name: "Dime (Investment)", shortName: "DIME", balance: 85000, type: "investment" },
    { id: "external", name: "External / Gold", shortName: "EXTERNAL", balance: 40000, type: "investment" },
  ],
  expenseCategoryGroups: DEFAULT_EXPENSE_GROUPS,
  incomeCategoryGroups: DEFAULT_INCOME_GROUPS,
  transactions: [
    {
      id: "t1",
      date: "2026-12-18",
      type: "income",
      amount: 35000,
      accountId: "krungsri",
      mainCategory: "Main Job",
      category: "Salary",
      note: "Monthly salary",
    },
    {
      id: "t2",
      date: "2026-12-18",
      type: "income",
      amount: 6500,
      accountId: "kbank-1",
      mainCategory: "Side Hustle & Teaching",
      category: "Tutoring / Teaching",
      note: "Weekly tutoring fee",
    },
    {
      id: "t3",
      date: "2026-12-18",
      type: "transfer",
      amount: 10000,
      accountId: "krungsri",
      toAccountId: "kept",
      category: "Savings Transfer",
      note: "Monthly transfer to KEPT",
    },
    {
      id: "t4",
      date: "2026-12-17",
      type: "expense",
      amount: 4200,
      accountId: "kbank-1",
      mainCategory: "Food & Dining",
      category: "Family Feast (Big Meal)",
      note: "Japanese dinner with family",
    },
    {
      id: "t5",
      date: "2026-12-16",
      type: "expense",
      amount: 2800,
      accountId: "kbank-1",
      mainCategory: "Personal & Self-Care",
      category: "Self-Care (Laser / Skincare)",
      note: "Laser session + serum",
    },
    {
      id: "t6",
      date: "2026-12-15",
      type: "expense",
      amount: 699,
      accountId: "kbank-1",
      mainCategory: "Family & Housing",
      category: "Parents' Mobile Plan",
      note: "Monthly bill for Mom",
    },
    {
      id: "t7",
      date: "2026-12-14",
      type: "investment",
      amount: 45000,
      accountId: "dime",
      category: "Dime Portfolio",
      assetType: "Stocks",
      isDime: true,
      note: "US Tech Stocks (AAPL, MSFT)",
    },
    {
      id: "t8",
      date: "2026-12-14",
      type: "investment",
      amount: 40000,
      accountId: "dime",
      category: "Dime Portfolio",
      assetType: "Mutual Funds",
      isDime: true,
      note: "S&P500 Index Fund",
    },
    {
      id: "t9",
      date: "2026-12-10",
      type: "investment",
      amount: 40000,
      accountId: "external",
      category: "External Portfolio",
      assetType: "Gold",
      isDime: false,
      note: "Physical gold savings",
    },
  ],
  events: [
    {
      id: "e1",
      title: "Data Analytics Class",
      date: "2026-12-18",
      startTime: "09:00",
      endTime: "12:00",
      category: "study",
      people: "Prof. Somchai, Project Team",
      details: "Prepare Chapter 3 progress slides",
    },
    {
      id: "e2",
      title: "Main Work Weekly Sync",
      date: "2026-12-18",
      startTime: "13:30",
      endTime: "15:00",
      category: "work",
      people: "P'A, Product Team",
      details: "Update Q1 timeline and review requirements",
    },
    {
      id: "e3",
      title: "High School Math Tutoring",
      date: "2026-12-18",
      startTime: "17:30",
      endTime: "19:30",
      category: "teaching",
      people: "Nong Namsai",
      details: "Calculus review + past exam practice",
    },
    {
      id: "e4",
      title: "Dental Checkup",
      date: "2026-12-19",
      startTime: "10:30",
      endTime: "11:30",
      category: "personal",
      people: "Dental Clinic",
      details: "Annual scaling & checkup",
    },
    {
      id: "e5",
      title: "Client Briefing Meeting",
      date: "2026-12-20",
      startTime: "14:00",
      endTime: "15:30",
      category: "personal",
      people: "Khun Beam (Client)",
      details: "Meet at cafe, bring portfolio",
    },
  ],
  todos: [
    {
      id: "td1",
      title: "Submit Study Project Report",
      category: "study",
      deadline: "2026-12-20",
      doDate: "2026-12-18",
      status: "doing",
      people: "Prof. Somchai",
      notes: "- Proofread chapters 1-3\n- Export high-res PNG charts\n- Upload PDF before 23:59",
    },
    {
      id: "td2",
      title: "Prepare Next Week's Tutoring Sheet",
      category: "teaching",
      deadline: "2026-12-21",
      doDate: "2026-12-19",
      status: "todo",
      people: "Nong Namsai",
      notes: "- Compile 15 practice problems\n- Create separate solution key",
    },
    {
      id: "td3",
      title: "Finalize Main Work System Design",
      category: "work",
      deadline: "2026-12-22",
      doDate: "2026-12-18",
      status: "todo",
      people: "P'A",
      notes: "Double-check API spec with Backend team",
    },
    {
      id: "td4",
      title: "Book New Year Trip & Hotel",
      category: "personal",
      deadline: "2026-12-23",
      doDate: "2026-12-19",
      status: "done",
      people: "Family",
      notes: "Hotel booked, need to check train schedule",
    },
  ],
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
