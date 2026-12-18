"use client";

import React, { useState, useMemo } from "react";
import {
  AccountId,
  HubData,
  InvestmentAssetType,
  Transaction,
  TransactionType,
} from "@/types/hub";
import {
  ArrowRightLeft,
  Plus,
  TrendingUp,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
  PieChart,
} from "lucide-react";

interface FinanceModuleProps {
  data: HubData;
  onUpdate: (next: HubData) => void;
}

const ASSET_TYPES: InvestmentAssetType[] = [
  "Stocks",
  "Mutual Funds",
  "Gold",
  "Savings / Other",
];

export default function FinanceModule({ data, onUpdate }: FinanceModuleProps) {
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [accountId, setAccountId] = useState<AccountId>("kbank-1");
  const [toAccountId, setToAccountId] = useState<AccountId>("kept");

  const [mainCategory, setMainCategory] = useState(
    data.expenseCategoryGroups[0]?.main || ""
  );
  const [category, setCategory] = useState(
    data.expenseCategoryGroups[0]?.subs[0] || ""
  );
  const [newSubCategory, setNewSubCategory] = useState("");
  const [assetType, setAssetType] = useState<InvestmentAssetType>("Stocks");
  const [isDime, setIsDime] = useState(true);
  const [note, setNote] = useState("");

  const currentGroups =
    type === "income" ? data.incomeCategoryGroups : data.expenseCategoryGroups;

  const activeSubCategories = useMemo(() => {
    return currentGroups.find((g) => g.main === mainCategory)?.subs || [];
  }, [currentGroups, mainCategory]);

  // Totals
  const totalBalance = useMemo(
    () => data.accounts.reduce((sum, a) => sum + a.balance, 0),
    [data.accounts]
  );

  const totalIncome = useMemo(
    () =>
      data.transactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0),
    [data.transactions]
  );

  const totalExpense = useMemo(
    () =>
      data.transactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0),
    [data.transactions]
  );

  // Expense breakdown sorted highest first
  const expenseSummary = useMemo(() => {
    const map = new Map<string, { total: number; main?: string }>();
    data.transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const prev = map.get(t.category) || { total: 0, main: t.mainCategory };
        map.set(t.category, {
          total: prev.total + t.amount,
          main: prev.main || t.mainCategory,
        });
      });
    return Array.from(map.entries())
      .map(([cat, info]) => ({
        category: cat,
        mainCategory: info.main,
        total: info.total,
        percent: totalExpense > 0 ? (info.total / totalExpense) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [data.transactions, totalExpense]);

  // Investment allocation
  const investmentSummary = useMemo(() => {
    const invTx = data.transactions.filter((t) => t.type === "investment");
    const totalInv = invTx.reduce((sum, t) => sum + t.amount, 0);
    const byAsset = new Map<string, number>();
    let dimeTotal = 0;
    let externalTotal = 0;

    invTx.forEach((t) => {
      const key = t.assetType || "Savings / Other";
      byAsset.set(key, (byAsset.get(key) || 0) + t.amount);
      if (t.isDime) dimeTotal += t.amount;
      else externalTotal += t.amount;
    });

    const breakdown = Array.from(byAsset.entries())
      .map(([asset, total]) => ({
        asset,
        total,
        percent: totalInv > 0 ? (total / totalInv) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);

    return { totalInv, dimeTotal, externalTotal, breakdown };
  }, [data.transactions]);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === "expense") {
      const firstGroup = data.expenseCategoryGroups[0];
      setMainCategory(firstGroup?.main || "");
      setCategory(firstGroup?.subs[0] || "");
    } else if (nextType === "income") {
      const firstGroup = data.incomeCategoryGroups[0];
      setMainCategory(firstGroup?.main || "");
      setCategory(firstGroup?.subs[0] || "");
    } else if (nextType === "investment") {
      setAccountId(isDime ? "dime" : "external");
    }
  };

  const handleMainCategoryChange = (nextMain: string) => {
    setMainCategory(nextMain);
    const subs = currentGroups.find((g) => g.main === nextMain)?.subs || [];
    setCategory(subs[0] || "");
  };

  const handleAddSubCategory = () => {
    const trimmed = newSubCategory.trim();
    if (!trimmed || !mainCategory) return;

    if (type === "expense") {
      const nextGroups = data.expenseCategoryGroups.map((g) =>
        g.main === mainCategory && !g.subs.includes(trimmed)
          ? { ...g, subs: [...g.subs, trimmed] }
          : g
      );
      onUpdate({ ...data, expenseCategoryGroups: nextGroups });
      setCategory(trimmed);
    } else if (type === "income") {
      const nextGroups = data.incomeCategoryGroups.map((g) =>
        g.main === mainCategory && !g.subs.includes(trimmed)
          ? { ...g, subs: [...g.subs, trimmed] }
          : g
      );
      onUpdate({ ...data, incomeCategoryGroups: nextGroups });
      setCategory(trimmed);
    }
    setNewSubCategory("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      date,
      type,
      amount: numAmount,
      accountId,
      toAccountId: type === "transfer" ? toAccountId : undefined,
      mainCategory:
        type === "expense" || type === "income" ? mainCategory : undefined,
      category:
        type === "transfer"
          ? "Savings Transfer"
          : type === "investment"
          ? isDime
            ? "Dime Portfolio"
            : "External Portfolio"
          : category,
      assetType: type === "investment" ? assetType : undefined,
      isDime: type === "investment" ? isDime : undefined,
      note: note.trim(),
    };

    const nextAccounts = data.accounts.map((acc) => {
      if (type === "income" && acc.id === accountId) {
        return { ...acc, balance: acc.balance + numAmount };
      }
      if (type === "expense" && acc.id === accountId) {
        return { ...acc, balance: acc.balance - numAmount };
      }
      if (type === "transfer") {
        if (acc.id === accountId) return { ...acc, balance: acc.balance - numAmount };
        if (acc.id === toAccountId) return { ...acc, balance: acc.balance + numAmount };
      }
      if (type === "investment" && acc.id === accountId) {
        return { ...acc, balance: acc.balance + numAmount };
      }
      return acc;
    });

    onUpdate({
      ...data,
      accounts: nextAccounts,
      transactions: [newTx, ...data.transactions],
    });

    setAmount("");
    setNote("");
  };

  const handleDeleteTx = (tx: Transaction) => {
    const nextAccounts = data.accounts.map((acc) => {
      if (tx.type === "income" && acc.id === tx.accountId) {
        return { ...acc, balance: acc.balance - tx.amount };
      }
      if (tx.type === "expense" && acc.id === tx.accountId) {
        return { ...acc, balance: acc.balance + tx.amount };
      }
      if (tx.type === "transfer") {
        if (acc.id === tx.accountId) return { ...acc, balance: acc.balance + tx.amount };
        if (acc.id === tx.toAccountId) return { ...acc, balance: acc.balance - tx.amount };
      }
      if (tx.type === "investment" && acc.id === tx.accountId) {
        return { ...acc, balance: acc.balance - tx.amount };
      }
      return acc;
    });

    onUpdate({
      ...data,
      accounts: nextAccounts,
      transactions: data.transactions.filter((t) => t.id !== tx.id),
    });
  };

  const getAccountName = (id?: AccountId) =>
    data.accounts.find((a) => a.id === id)?.shortName || id || "";

  return (
    <div className="space-y-6">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#95ced5] shadow-xs">
          <div className="flex items-center justify-between text-[#979b91] text-sm mb-2">
            <span>Total Net Worth</span>
            <Wallet className="w-4 h-4 text-[#4f999e]" />
          </div>
          <div className="text-2xl font-bold text-[#13434a]">
            ฿{totalBalance.toLocaleString()}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#95ced5] shadow-xs">
          <div className="flex items-center justify-between text-[#979b91] text-sm mb-2">
            <span>Total Income</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700">
            +฿{totalIncome.toLocaleString()}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#95ced5] shadow-xs">
          <div className="flex items-center justify-between text-[#979b91] text-sm mb-2">
            <span>Total Expenses</span>
            <ArrowUpRight className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-600">
            -฿{totalExpense.toLocaleString()}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#95ced5] shadow-xs">
          <div className="flex items-center justify-between text-[#979b91] text-sm mb-2">
            <span>Investment Portfolio</span>
            <TrendingUp className="w-4 h-4 text-[#4f999e]" />
          </div>
          <div className="text-2xl font-bold text-[#13434a]">
            ฿{investmentSummary.totalInv.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Account Balances */}
      <div className="bg-white rounded-2xl p-5 border border-[#95ced5]">
        <h3 className="text-sm font-semibold text-[#13434a] mb-3">
          Account Balances
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {data.accounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-xl p-3 bg-[#f7f4ea] border border-[#95ced5]/60"
            >
              <div className="text-xs font-medium text-[#979b91] truncate">
                {acc.name}
              </div>
              <div className="text-lg font-bold text-[#13434a] mt-1">
                ฿{acc.balance.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Add Transaction Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#95ced5]">
          <h3 className="text-base font-semibold text-[#13434a] mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#4f999e]" />
            New Transaction
          </h3>

          {/* Type Tabs */}
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#f7f4ea] rounded-xl border border-[#95ced5]/60 mb-4">
            {(
              [
                { id: "expense", label: "Expense" },
                { id: "income", label: "Income" },
                { id: "transfer", label: "Transfer" },
                { id: "investment", label: "Invest" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTypeChange(tab.id)}
                className={`py-2 text-xs font-medium rounded-lg transition-colors ${
                  type === tab.id
                    ? "bg-[#4f999e] text-white shadow-xs"
                    : "text-[#13434a] hover:bg-[#95ced5]/30"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#979b91] mb-1">Amount (THB)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm focus:outline-none focus:border-[#4f999e]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#979b91] mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm focus:outline-none focus:border-[#4f999e]"
                />
              </div>
            </div>

            {type === "transfer" ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">From Account</label>
                  <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value as AccountId)}
                    className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                  >
                    {data.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.shortName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">To Account</label>
                  <select
                    value={toAccountId}
                    onChange={(e) => setToAccountId(e.target.value as AccountId)}
                    className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                  >
                    {data.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.shortName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs text-[#979b91] mb-1">Account</label>
                <select
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value as AccountId)}
                  className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                >
                  {data.accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(type === "expense" || type === "income") && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#979b91] mb-1">
                      Main Category
                    </label>
                    <select
                      value={mainCategory}
                      onChange={(e) => handleMainCategoryChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                    >
                      {currentGroups.map((g) => (
                        <option key={g.main} value={g.main}>
                          {g.main}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#979b91] mb-1">
                      Subcategory
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                    >
                      {activeSubCategories.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubCategory}
                    onChange={(e) => setNewSubCategory(e.target.value)}
                    placeholder={`Add subcategory under "${mainCategory}"...`}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[#95ced5]/60 text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubCategory}
                    className="px-3 py-1.5 rounded-lg bg-[#95ced5]/40 text-[#13434a] text-xs font-medium hover:bg-[#95ced5]/70"
                  >
                    + Add Sub
                  </button>
                </div>
              </div>
            )}

            {type === "investment" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">Asset Type</label>
                  <select
                    value={assetType}
                    onChange={(e) =>
                      setAssetType(e.target.value as InvestmentAssetType)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                  >
                    {ASSET_TYPES.map((at) => (
                      <option key={at} value={at}>
                        {at}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">Platform</label>
                  <select
                    value={isDime ? "dime" : "external"}
                    onChange={(e) => {
                      const d = e.target.value === "dime";
                      setIsDime(d);
                      setAccountId(d ? "dime" : "external");
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                  >
                    <option value="dime">Dime App</option>
                    <option value="external">External / Offline</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-[#979b91] mb-1">Note</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Details, ticker symbol, or description..."
                className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm focus:outline-none focus:border-[#4f999e]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#4f999e] hover:bg-[#13434a] text-white font-medium text-sm transition-colors"
            >
              Save Transaction
            </button>
          </form>
        </div>

        {/* Summary Tables: Expense Ranking & Investment Allocation */}
        <div className="lg:col-span-7 space-y-6">
          {/* Expense Summary */}
          <div className="bg-white rounded-2xl p-5 border border-[#95ced5]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#13434a] flex items-center gap-2">
                <PieChart className="w-4 h-4 text-[#4f999e]" />
                Expense Breakdown (Highest First)
              </h3>
              <span className="text-xs text-[#979b91]">
                Total ฿{totalExpense.toLocaleString()}
              </span>
            </div>

            {expenseSummary.length === 0 ? (
              <p className="text-sm text-[#979b91] py-4 text-center">
                No expenses recorded yet
              </p>
            ) : (
              <div className="space-y-3">
                {expenseSummary.map((item) => (
                  <div key={item.category}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-[#13434a]">
                        {item.category}
                        {item.mainCategory && (
                          <span className="ml-1.5 text-[10px] text-[#979b91]">
                            ({item.mainCategory})
                          </span>
                        )}
                      </span>
                      <span className="text-[#979b91]">
                        ฿{item.total.toLocaleString()} ({item.percent.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#f7f4ea] rounded-full overflow-hidden border border-[#95ced5]/50">
                      <div
                        className="h-full bg-[#4f999e] rounded-full"
                        style={{ width: `${Math.min(item.percent, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Investment Allocation */}
          <div className="bg-white rounded-2xl p-5 border border-[#95ced5]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-[#13434a] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#4f999e]" />
                Investment Allocation (Dime + External)
              </h3>
              <div className="text-xs text-[#979b91] flex gap-3">
                <span>Dime: ฿{investmentSummary.dimeTotal.toLocaleString()}</span>
                <span>External: ฿{investmentSummary.externalTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {investmentSummary.breakdown.map((item) => (
                <div
                  key={item.asset}
                  className="p-3 rounded-xl bg-[#95ced5]/20 border border-[#95ced5]"
                >
                  <div className="text-xs text-[#979b91]">{item.asset}</div>
                  <div className="text-base font-bold text-[#13434a] mt-1">
                    ฿{item.total.toLocaleString()}
                  </div>
                  <div className="text-xs font-medium text-[#4f999e] mt-0.5">
                    {item.percent.toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl p-5 border border-[#95ced5]">
        <h3 className="text-base font-semibold text-[#13434a] mb-3">
          Recent Transactions
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#95ced5]/50 text-xs text-[#979b91]">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Category / Asset</th>
                <th className="py-2 pr-3">Account</th>
                <th className="py-2 pr-3">Note</th>
                <th className="py-2 text-right">Amount</th>
                <th className="py-2 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f7f4ea]">
              {data.transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#f7f4ea]/60">
                  <td className="py-2.5 pr-3 text-xs text-[#979b91] whitespace-nowrap">
                    {tx.date}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        tx.type === "income"
                          ? "bg-emerald-100 text-emerald-800"
                          : tx.type === "expense"
                          ? "bg-rose-100 text-rose-800"
                          : tx.type === "transfer"
                          ? "bg-[#95ced5]/40 text-[#13434a]"
                          : "bg-[#f7f4ea] text-[#13434a] border border-[#95ced5]"
                      }`}
                    >
                      {tx.type === "transfer" && (
                        <ArrowRightLeft className="w-3 h-3" />
                      )}
                      {tx.type === "income"
                        ? "Income"
                        : tx.type === "expense"
                        ? "Expense"
                        : tx.type === "transfer"
                        ? "Transfer"
                        : "Invest"}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-medium text-[#13434a]">
                    {tx.category}
                    {tx.mainCategory && (
                      <span className="ml-1.5 text-xs text-[#979b91] font-normal">
                        • {tx.mainCategory}
                      </span>
                    )}
                    {tx.assetType ? ` (${tx.assetType})` : ""}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-[#979b91]">
                    {getAccountName(tx.accountId)}
                    {tx.toAccountId ? ` → ${getAccountName(tx.toAccountId)}` : ""}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-[#979b91]">
                    {tx.note || "-"}
                  </td>
                  <td
                    className={`py-2.5 text-right font-semibold whitespace-nowrap ${
                      tx.type === "income"
                        ? "text-emerald-700"
                        : tx.type === "expense"
                        ? "text-rose-600"
                        : "text-[#13434a]"
                    }`}
                  >
                    {tx.type === "income" ? "+" : tx.type === "expense" ? "-" : ""}
                    ฿{tx.amount.toLocaleString()}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteTx(tx)}
                      className="p-1 text-[#979b91] hover:text-rose-600"
                      title="Delete transaction"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
