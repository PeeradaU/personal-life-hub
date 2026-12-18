"use client";

import React, { useState, useEffect } from "react";
import { HubData } from "@/types/hub";
import { INITIAL_HUB_DATA } from "@/lib/storage";
import { syncLoadHubData, syncSaveHubData } from "@/lib/supabase";
import FinanceModule from "@/components/FinanceModule";
import ScheduleModule from "@/components/ScheduleModule";
import TodoModule from "@/components/TodoModule";
import { Wallet, CalendarDays, CheckSquare, RotateCcw, Cloud, HardDrive, Undo2, Redo2 } from "lucide-react";

type ActiveTab = "finance" | "schedule" | "todo";

export default function HomePage() {
  const [data, setData] = useState<HubData>(INITIAL_HUB_DATA);
  const [past, setPast] = useState<HubData[]>([]);
  const [future, setFuture] = useState<HubData[]>([]);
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
    setPast((prev) => [...prev.slice(-29), data]);
    setFuture([]);
    setData(next);
    syncSaveHubData(next);
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [data, ...prev]);
    setData(previous);
    syncSaveHubData(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev, data]);
    setData(next);
    syncSaveHubData(next);
  };

  const handleReset = () => {
    if (confirm("Reset all data back to the default sample data?")) {
      setPast((prev) => [...prev.slice(-29), data]);
      setFuture([]);
      setData(INITIAL_HUB_DATA);
      syncSaveHubData(INITIAL_HUB_DATA);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F7F0F0] flex items-center justify-center text-[#767B91] text-sm">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F0F0] text-[#003844] flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white/95 backdrop-blur-xs border-b-2 border-[#003844]/20 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#003844] text-[#FFE0B5] flex items-center justify-center font-bold text-base shadow-xs">
              P
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#003844] leading-tight">
                Personal Life Hub
              </h1>
              <p className="text-xs text-[#767B91]">
                Finance • Schedule • To-Do Hub
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1.5 bg-[#F7F0F0] p-1 rounded-xl border border-[#003844]/25">
            <button
              type="button"
              onClick={() => setActiveTab("finance")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === "finance"
                  ? "bg-[#003844] text-white shadow-xs"
                  : "text-[#003844] hover:bg-[#FFE0B5]/60"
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
                  ? "bg-[#003844] text-white shadow-xs"
                  : "text-[#003844] hover:bg-[#FFE0B5]/60"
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
                  ? "bg-[#003844] text-white shadow-xs"
                  : "text-[#003844] hover:bg-[#FFE0B5]/60"
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              To-Do & Notes
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-[#F7F0F0] p-1 rounded-lg border border-[#003844]/20">
              <button
                type="button"
                onClick={handleUndo}
                disabled={past.length === 0}
                className="p-1.5 rounded-md text-[#003844] hover:bg-[#FFE0B5]/60 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={future.length === 0}
                className="p-1.5 rounded-md text-[#003844] hover:bg-[#FFE0B5]/60 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                syncSource === "cloud"
                  ? "bg-[#FFE0B5]/50 text-[#003844] border-[#003844]/30"
                  : "bg-[#F7F0F0] text-[#767B91] border-[#767B91]/40"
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[#6B2737] hover:bg-[#FFE0B5]/50 border border-[#6B2737]/30 transition-colors"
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
