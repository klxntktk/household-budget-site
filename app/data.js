/* Fictional household data for the Carter family, November 2026.
   Every figure is invented for the demo. Amounts are US dollars.
   The November category totals below are the exact sums of the
   November transactions, so the overview, budget and charts agree. */

export const FAMILY = {
  name: "The Carter Family",
  tagline: "Household budget · November 2026",
  members: [
    { id: "daniel", name: "Daniel Carter", role: "Dad", color: "#3b82f6" },
    { id: "emily", name: "Emily Carter", role: "Mom", color: "#ec4899" },
    { id: "sophie", name: "Sophie Carter", role: "Daughter · 14", color: "#8b5cf6" },
    { id: "jack", name: "Jack Carter", role: "Son · 9", color: "#f59e0b" },
  ],
};

export const CATEGORIES = [
  { id: "housing", name: "Housing", color: "#6366f1", icon: "home", budget: 1850 },
  { id: "groceries", name: "Groceries", color: "#22c55e", icon: "cart", budget: 750 },
  { id: "dining", name: "Dining Out", color: "#f59e0b", icon: "cup", budget: 320 },
  { id: "transport", name: "Transport", color: "#3b82f6", icon: "car", budget: 420 },
  { id: "utilities", name: "Utilities", color: "#8b5cf6", icon: "zap", budget: 380 },
  { id: "entertainment", name: "Entertainment", color: "#ec4899", icon: "film", budget: 200 },
  { id: "health", name: "Health", color: "#14b8a6", icon: "heart", budget: 280 },
  { id: "education", name: "Education", color: "#f97316", icon: "book", budget: 350 },
  { id: "shopping", name: "Shopping", color: "#06b6d4", icon: "bag", budget: 400 },
  { id: "subscriptions", name: "Subscriptions", color: "#64748b", icon: "repeat", budget: 120 },
  { id: "savings", name: "Savings", color: "#84cc16", icon: "trend", budget: 2000 },
  { id: "misc", name: "Misc", color: "#94a3b8", icon: "dots", budget: 150 },
];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const CURRENT_MONTH = 10; /* November (0-based) */
export const CURRENT_YEAR = 2026;

/* Transaction rows: [day, month(0-based), description, category, amount, member, kind]
   kind is "exp" (money out) or "inc" (money in). */
const RAW = [
  /* ---- November 2026: income ---- */
  [1, 10, "Salary — Daniel Carter", "income", 6400, "daniel", "inc"],
  [1, 10, "Salary — Emily Carter", "income", 3800, "emily", "inc"],
  [15, 10, "Freelance design project", "income", 450, "emily", "inc"],
  /* ---- November 2026: housing ---- */
  [1, 10, "Mortgage payment", "housing", 1850, "daniel", "exp"],
  /* ---- November 2026: groceries (682.00) ---- */
  [2, 10, "Whole Foods Market", "groceries", 142.5, "emily", "exp"],
  [6, 10, "Trader Joe's", "groceries", 86.2, "emily", "exp"],
  [9, 10, "Costco Wholesale", "groceries", 187.4, "daniel", "exp"],
  [13, 10, "Kroger", "groceries", 74.15, "emily", "exp"],
  [19, 10, "Whole Foods Market", "groceries", 118.9, "emily", "exp"],
  [24, 10, "Trader Joe's", "groceries", 72.85, "daniel", "exp"],
  /* ---- November 2026: dining out (385.00) ---- */
  [3, 10, "Olive Garden — family dinner", "dining", 86.4, "family", "exp"],
  [7, 10, "Chipotle", "dining", 34.2, "sophie", "exp"],
  [11, 10, "Starbucks", "dining", 18.75, "emily", "exp"],
  [14, 10, "The Cheesecake Factory", "dining", 92.6, "family", "exp"],
  [18, 10, "Domino's Pizza", "dining", 28.45, "jack", "exp"],
  [21, 10, "Starbucks", "dining", 22.3, "daniel", "exp"],
  [25, 10, "Panera Bread", "dining", 41.8, "emily", "exp"],
  [27, 10, "Chipotle", "dining", 60.5, "family", "exp"],
  /* ---- November 2026: transport (398.00) ---- */
  [4, 10, "Shell — gas", "transport", 48.2, "daniel", "exp"],
  [8, 10, "Geico — car insurance", "transport", 132, "daniel", "exp"],
  [12, 10, "Shell — gas", "transport", 52.75, "emily", "exp"],
  [16, 10, "Downtown parking", "transport", 18, "daniel", "exp"],
  [20, 10, "Shell — gas", "transport", 46.3, "daniel", "exp"],
  [23, 10, "Uber", "transport", 24.6, "emily", "exp"],
  [26, 10, "Shell — gas", "transport", 51.15, "daniel", "exp"],
  [27, 10, "Car wash", "transport", 25, "daniel", "exp"],
  /* ---- November 2026: utilities (372.00) ---- */
  [5, 10, "City Power — electricity", "utilities", 142, "family", "exp"],
  [10, 10, "City Water", "utilities", 64, "family", "exp"],
  [15, 10, "Comcast — internet", "utilities", 79, "family", "exp"],
  [20, 10, "T-Mobile — mobile plan", "utilities", 87, "family", "exp"],
  /* ---- November 2026: entertainment (245.00) ---- */
  [6, 10, "AMC Theatres — movie night", "entertainment", 38.5, "family", "exp"],
  [13, 10, "Concert tickets", "entertainment", 125, "emily", "exp"],
  [20, 10, "Bowling night", "entertainment", 42, "family", "exp"],
  [26, 10, "Board game — Target", "entertainment", 39.5, "sophie", "exp"],
  /* ---- November 2026: health (210.00) ---- */
  [7, 10, "CVS Pharmacy", "health", 34.25, "emily", "exp"],
  [14, 10, "Dental checkup — Sophie", "health", 120, "sophie", "exp"],
  [21, 10, "Vitamins and supplements", "health", 55.75, "emily", "exp"],
  /* ---- November 2026: education (338.00) ---- */
  [3, 10, "School lunch fees", "education", 95, "family", "exp"],
  [10, 10, "Textbooks — Sophie", "education", 68.5, "sophie", "exp"],
  [17, 10, "Math tutoring — Jack", "education", 120, "jack", "exp"],
  [24, 10, "Art supplies", "education", 54.5, "sophie", "exp"],
  /* ---- November 2026: shopping (512.00) ---- */
  [4, 10, "Amazon", "shopping", 64.9, "emily", "exp"],
  [9, 10, "Target — clothing", "shopping", 128.4, "sophie", "exp"],
  [15, 10, "Home Depot", "shopping", 96.75, "daniel", "exp"],
  [19, 10, "Amazon", "shopping", 58.2, "emily", "exp"],
  [23, 10, "Nike — shoes for Jack", "shopping", 112, "jack", "exp"],
  [27, 10, "Target — home goods", "shopping", 51.75, "emily", "exp"],
  /* ---- November 2026: subscriptions (118.00) ---- */
  [1, 10, "Netflix", "subscriptions", 15.49, "family", "exp"],
  [1, 10, "Spotify", "subscriptions", 11.99, "family", "exp"],
  [2, 10, "iCloud storage", "subscriptions", 2.99, "family", "exp"],
  [5, 10, "Amazon Prime", "subscriptions", 14.99, "family", "exp"],
  [12, 10, "Gym membership", "subscriptions", 45, "daniel", "exp"],
  [18, 10, "Disney+", "subscriptions", 13.99, "family", "exp"],
  [25, 10, "Audible", "subscriptions", 13.55, "emily", "exp"],
  /* ---- November 2026: savings ---- */
  [1, 10, "Transfer to savings account", "savings", 2000, "family", "exp"],
  /* ---- November 2026: misc (95.00) ---- */
  [8, 10, "Birthday gift for Grandma", "misc", 45, "emily", "exp"],
  [16, 10, "Post office", "misc", 12.5, "daniel", "exp"],
  [22, 10, "Charity donation", "misc", 25, "family", "exp"],
  [28, 10, "Miscellaneous", "misc", 12.5, "daniel", "exp"],
  /* ---- October 2026: a few recent rows for context ---- */
  [28, 9, "Whole Foods Market", "groceries", 128.4, "emily", "exp"],
  [27, 9, "Shell — gas", "transport", 49.8, "daniel", "exp"],
  [25, 9, "Netflix", "subscriptions", 15.49, "family", "exp"],
  [24, 9, "Target — clothing", "shopping", 86.2, "emily", "exp"],
  [22, 9, "Salary — Daniel Carter", "income", 6400, "daniel", "inc"],
  [22, 9, "Salary — Emily Carter", "income", 3800, "emily", "inc"],
  [20, 9, "Chipotle", "dining", 42.1, "sophie", "exp"],
  [18, 9, "City Power — electricity", "utilities", 138.9, "family", "exp"],
  [15, 9, "Mortgage payment", "housing", 1850, "daniel", "exp"],
  [12, 9, "Trader Joe's", "groceries", 94.6, "emily", "exp"],
];

/* Income rows carry the category id "income", which is not a spending
   category; spending totals always count kind "exp" only. */
export const TRANSACTIONS = RAW.map((r, i) => ({
  id: "t" + (i + 1),
  date: new Date(CURRENT_YEAR, r[1], r[0]),
  desc: r[2],
  cat: r[3],
  amount: r[4],
  member: r[5],
  kind: r[6],
}));

/* Recurring bills for November. status: "paid" | "due" | "upcoming". */
export const BILLS = [
  { id: "b1", name: "Mortgage", cat: "housing", amount: 1850, dueDay: 1, status: "paid", autopay: true },
  { id: "b2", name: "Netflix", cat: "subscriptions", amount: 15.49, dueDay: 1, status: "paid", autopay: true },
  { id: "b3", name: "Spotify", cat: "subscriptions", amount: 11.99, dueDay: 1, status: "paid", autopay: true },
  { id: "b4", name: "iCloud storage", cat: "subscriptions", amount: 2.99, dueDay: 2, status: "paid", autopay: true },
  { id: "b5", name: "Amazon Prime", cat: "subscriptions", amount: 14.99, dueDay: 5, status: "paid", autopay: true },
  { id: "b6", name: "City Power — electricity", cat: "utilities", amount: 142, dueDay: 5, status: "paid", autopay: true },
  { id: "b7", name: "Geico — car insurance", cat: "transport", amount: 132, dueDay: 8, status: "paid", autopay: false },
  { id: "b8", name: "City Water", cat: "utilities", amount: 64, dueDay: 10, status: "paid", autopay: true },
  { id: "b9", name: "Gym membership", cat: "subscriptions", amount: 45, dueDay: 12, status: "paid", autopay: true },
  { id: "b10", name: "Comcast — internet", cat: "utilities", amount: 79, dueDay: 15, status: "paid", autopay: true },
  { id: "b11", name: "Disney+", cat: "subscriptions", amount: 13.99, dueDay: 18, status: "due", autopay: true },
  { id: "b12", name: "T-Mobile — mobile plan", cat: "utilities", amount: 87, dueDay: 20, status: "paid", autopay: true },
  { id: "b13", name: "Audible", cat: "subscriptions", amount: 13.55, dueDay: 25, status: "due", autopay: true },
  { id: "b14", name: "Credit card — minimum", cat: "misc", amount: 320, dueDay: 28, status: "due", autopay: false },
  { id: "b15", name: "Home insurance", cat: "housing", amount: 145, dueDay: 30, status: "upcoming", autopay: false },
];

/* Savings goals. */
export const GOALS = [
  { id: "g1", name: "Emergency Fund", saved: 8400, target: 12000, due: "Jun 2027", monthly: 500, color: "#0e9f6e" },
  { id: "g2", name: "Family Vacation — Hawaii", saved: 2400, target: 4000, due: "Jul 2027", monthly: 200, color: "#0ea5e9" },
  { id: "g3", name: "New Car", saved: 5500, target: 15000, due: "Dec 2027", monthly: 400, color: "#f59e0b" },
  { id: "g4", name: "Kids' College Fund", saved: 3200, target: 10000, due: "Aug 2028", monthly: 250, color: "#8b5cf6" },
];
