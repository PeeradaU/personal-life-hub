"use client";

import React, { useState, useEffect } from "react";
import { HubData } from "@/types/hub";
import { INITIAL_HUB_DATA } from "@/lib/storage";
import { syncLoadHubData, syncSaveHubData } from "@/lib/supabase";
import FinanceModule from "@/components/FinanceModule";
import ScheduleModule from "@/components/ScheduleModule";
import TodoModule from "@/components/TodoModule";
import { Wallet, CalendarDays, CheckSquare, RotateCcw, Cloud, HardDrive } from "lucide-react";

type ActiveTab = "finance" | "schedule" | "todo";

export default function HomePage() {
  const [data, setData] = useState<HubData>(INITIAL_HUB_DATA);
  const [mounted, setMounted] = useState(false);
  const [syncSource, setSyncSource] = useState<"cloud" | "local">("local");
  const [activeTab, setActiveTab] = useState<ActiveTab>("finance");

  useEffect(() => {
    syncLoadHubData().then(({ data: loaded, source }) => {
      setData(loaded);
      setSyncSource(source);
      setMounted(true);
    });
  }, []);

  const handleUpdate = (next: HubData) => {
    setData(next);
    syncSaveHubData(next);
  };

  const handleReset = () => {
    if (confirm("Reset all data back to the default sample data?")) {
      setData(INITIAL_HUB_DATA);
      syncSaveHubData(INITIAL_HUB_DATA);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#f7f4ea] flex items-center justify-center text-[#979b91] text-sm">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f4ea] text-[#13434a] flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white/90 backdrop-blur-xs border-b border-[#95ced5] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#13434a] text-white flex items-center justify-center font-bold text-base shadow-xs">
              P
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#13434a] leading-tight">
                Personal Life Hub
              </h1>
              <p className="text-xs text-[#979b91]">
                Finance • Schedule • To-Do Hub
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1.5 bg-[#f7f4ea] p-1 rounded-xl border border-[#95ced5]/60">
            <button
              type="button"
              onClick={() => setActiveTab("finance")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "finance"
                  ? "bg-[#4f999e] text-white shadow-xs"
                  : "text-[#13434a] hover:bg-[#95ced5]/30"
              }`}
            >
              <Wallet className="w-4 h-4" />
              Finance & Portfolio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("schedule")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "schedule"
                  ? "bg-[#4f999e] text-white shadow-xs"
                  : "text-[#13434a] hover:bg-[#95ced5]/30"
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              Schedule
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("todo")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "todo"
                  ? "bg-[#4f999e] text-white shadow-xs"
                  : "text-[#13434a] hover:bg-[#95ced5]/30"
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              To-Do & Notes
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                syncSource === "cloud"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-[#f7f4ea] text-[#979b91] border-[#95ced5]/60"
              }`}
            >
              {syncSource === "cloud" ? (
                <>
                  <Cloud className="w-3 h-3" /> Cloud Synced
                </>
              ) : (
                <>
                  <HardDrive className="w-3 h-3" /> Local Mode
                </>
              )}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[#979b91] hover:text-[#13434a] hover:bg-[#95ced5]/20 border border-transparent hover:border-[#95ced5] transition-colors"
              title="Reset sample data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Data
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "finance" && (
          <FinanceModule data={data} onUpdate={handleUpdate} />
        )}
        {activeTab === "schedule" && (
          <ScheduleModule data={data} onUpdate={handleUpdate} />
        )}
        {activeTab === "todo" && (
          <TodoModule data={data} onUpdate={handleUpdate} />
        )}
      </main>
    </div>
  );
}
