"use client";

import React, { useState, useMemo } from "react";
import { AccountId, HubData, ScheduleCategory, ScheduleEvent, Transaction } from "@/types/hub";
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FileText,
  Pencil,
} from "lucide-react";

interface ScheduleModuleProps {
  data: HubData;
  onUpdate: (next: HubData) => void;
}

export const CATEGORY_CONFIG: Record<
  ScheduleCategory,
  { label: string; badgeClass: string; dotClass: string }
> = {
  study: {
    label: "Study",
    badgeClass: "bg-slate-200/80 text-slate-800 border-slate-300",
    dotClass: "bg-slate-400",
  },
  work: {
    label: "Main Work",
    badgeClass: "bg-emerald-100/90 text-emerald-900 border-emerald-200",
    dotClass: "bg-emerald-400",
  },
  teaching: {
    label: "Teaching",
    badgeClass: "bg-orange-100/90 text-orange-900 border-orange-200",
    dotClass: "bg-orange-300",
  },
  personal: {
    label: "Personal / Ad-hoc",
    badgeClass: "bg-pink-100/90 text-pink-900 border-pink-200",
    dotClass: "bg-pink-300",
  },
};

export default function ScheduleModule({ data, onUpdate }: ScheduleModuleProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [filterCat, setFilterCat] = useState<ScheduleCategory | "all">("all");

  // Form state
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:30");
  const [noTime, setNoTime] = useState(false);
  const [category, setCategory] = useState<ScheduleCategory>("work");
  const [people, setPeople] = useState("");
  const [details, setDetails] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [repeatDays, setRepeatDays] = useState<number[]>([1, 3, 5]); // Mon, Wed, Fri
  const [repeatUntil, setRepeatUntil] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editScope, setEditScope] = useState<"single" | "series">("single");
  const [origTitle, setOrigTitle] = useState("");
  const [origCategory, setOrigCategory] = useState<ScheduleCategory>("work");
  const [linkFinance, setLinkFinance] = useState(false);
  const [linkAmount, setLinkAmount] = useState("");
  const [linkAccountId, setLinkAccountId] = useState<AccountId>("kbank-2");

  // Auto-detect tutoring fee rules from people or title
  const detectTutoringRule = (peopleStr: string, titleStr: string) => {
    const combined = `${peopleStr} ${titleStr}`.toLowerCase();
    if (/\b2k\b/i.test(combined)) return 1200;
    if (/\b2m\b/i.test(combined)) return 1000;
    if (/\b(aii|fifa)\b/i.test(combined)) return 600;
    if (/\bleo\b/i.test(combined)) return 500;
    return null;
  };

  const handleSyncOldTeaching = () => {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const nowTimeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const newTxList: Transaction[] = [];
    let totalAdded = 0;

    data.events.forEach((ev) => {
      // Only recognize income for classes that have already finished
      const hasFinished =
        ev.date < todayStr ||
        (ev.date === todayStr && (!ev.endTime || ev.endTime <= nowTimeStr));
      if (!hasFinished) return;

      const amt = detectTutoringRule(ev.people, ev.title);
      if (amt === null) return;

      const expectedNote = `${ev.title}${ev.people !== "-" ? ` (${ev.people})` : ""}`;
      const alreadyExists = data.transactions.some(
        (tx) =>
          tx.type === "income" &&
          tx.date === ev.date &&
          tx.note === expectedNote
      );

      if (!alreadyExists) {
        newTxList.push({
          id: `tx-sync-${ev.id}-${Date.now()}`,
          date: ev.date,
          type: "income",
          amount: amt,
          accountId: "kbank-2",
          mainCategory: "Side Hustle & Teaching",
          category: "Tutoring / Teaching",
          note: expectedNote,
        });
        totalAdded += amt;
      }
    });

    if (newTxList.length === 0) {
      alert("All matching old teaching events are already synced!");
      return;
    }

    onUpdate({
      ...data,
      accounts: data.accounts.map((acc) =>
        acc.id === "kbank-2"
          ? { ...acc, balance: acc.balance + totalAdded }
          : acc
      ),
      transactions: [...newTxList, ...data.transactions],
    });
    alert(`Synced ${newTxList.length} teaching events (+฿${totalAdded.toLocaleString()} to KBANK 2)`);
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const calendarDays = useMemo(() => {
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (string | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(month + 1).padStart(2, "0");
      const dStr = String(d).padStart(2, "0");
      days.push(`${year}-${mStr}-${dStr}`);
    }
    return days;
  }, [year, month]);

  const filteredEvents = useMemo(() => {
    return data.events.filter(
      (ev) => filterCat === "all" || ev.category === filterCat
    );
  }, [data.events, filterCat]);

  const selectedDayEvents = useMemo(() => {
    return filteredEvents
      .filter((ev) => ev.date === selectedDate)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [filteredEvents, selectedDate]);

  const selectedDayDeadlines = useMemo(() => {
    return data.todos.filter(
      (td) =>
        td.deadline === selectedDate &&
        (filterCat === "all" || td.category === filterCat)
    );
  }, [data.todos, selectedDate, filterCat]);

  const toggleRepeatDay = (dayIdx: number) => {
    setRepeatDays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx]
    );
  };

  const handleEditEvent = (ev: ScheduleEvent) => {
    setEditingId(ev.id);
    setEditScope("single");
    setOrigTitle(ev.title);
    setOrigCategory(ev.category);
    setTitle(ev.title);
    setDate(ev.date);
    setCategory(ev.category);
    setPeople(ev.people === "-" ? "" : ev.people);
    setDetails(ev.details === "-" ? "" : ev.details);
    if (!ev.startTime) {
      setNoTime(true);
    } else {
      setNoTime(false);
      setStartTime(ev.startTime);
      setEndTime(ev.endTime || "10:30");
    }
    setIsRecurring(false);
  };

  const handleDeleteSeries = () => {
    if (!editingId) return;
    const count = data.events.filter(
      (ev) => ev.title === origTitle && ev.category === origCategory
    ).length;
    if (
      !confirm(
        `Delete all ${count} events titled "${origTitle}" in this category?`
      )
    ) {
      return;
    }
    onUpdate({
      ...data,
      events: data.events.filter(
        (ev) => !(ev.title === origTitle && ev.category === origCategory)
      ),
    });
    handleCancelEdit();
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setPeople("");
    setDetails("");
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingId) {
      if (isRecurring && repeatDays.length > 0 && repeatUntil >= date) {
        const restEvents: ScheduleEvent[] = [];
        const cur = new Date(`${date}T00:00:00`);
        const end = new Date(`${repeatUntil}T00:00:00`);
        let idx = 0;
        let firstUpdated = false;
        let updatedEvents = [...data.events];
        while (cur <= end && idx < 365) {
          if (repeatDays.includes(cur.getDay())) {
            const y = cur.getFullYear();
            const m = String(cur.getMonth() + 1).padStart(2, "0");
            const d = String(cur.getDate()).padStart(2, "0");
            const dStr = `${y}-${m}-${d}`;
            if (!firstUpdated) {
              firstUpdated = true;
              updatedEvents = updatedEvents.map((ev) =>
                ev.id === editingId
                  ? {
                      ...ev,
                      title: title.trim(),
                      date: dStr,
                      startTime: noTime ? "" : startTime,
                      endTime: noTime ? "" : endTime,
                      category,
                      people: people.trim() || "-",
                      details: details.trim() || "-",
                    }
                  : ev
              );
            } else if (editScope === "series") {
        onUpdate({
          ...data,
          events: data.events.map((ev) =>
            ev.title === origTitle && ev.category === origCategory
              ? {
                  ...ev,
                  title: title.trim(),
                  startTime: noTime ? "" : startTime,
                  endTime: noTime ? "" : endTime,
                  category,
                  people: people.trim() || "-",
                  details: details.trim() || "-",
                }
              : ev
          ),
        });
      } else {
              restEvents.push({
                id: `ev-${Date.now()}-${idx}`,
                title: title.trim(),
                date: dStr,
                startTime: noTime ? "" : startTime,
                endTime: noTime ? "" : endTime,
                category,
                people: people.trim() || "-",
                details: details.trim() || "-",
              });
            }
          }
          cur.setDate(cur.getDate() + 1);
          idx++;
        }
        onUpdate({ ...data, events: [...updatedEvents, ...restEvents] });
      } else if (editScope === "series") {
        onUpdate({
          ...data,
          events: data.events.map((ev) =>
            ev.title === origTitle && ev.category === origCategory
              ? {
                  ...ev,
                  title: title.trim(),
                  startTime: noTime ? "" : startTime,
                  endTime: noTime ? "" : endTime,
                  category,
                  people: people.trim() || "-",
                  details: details.trim() || "-",
                }
              : ev
          ),
        });
      } else {
        onUpdate({
          ...data,
          events: data.events.map((ev) =>
            ev.id === editingId
              ? {
                  ...ev,
                  title: title.trim(),
                  date,
                  startTime: noTime ? "" : startTime,
                  endTime: noTime ? "" : endTime,
                  category,
                  people: people.trim() || "-",
                  details: details.trim() || "-",
                }
              : ev
          ),
        });
      }
      setSelectedDate(date);
      handleCancelEdit();
      return;
    }

    const newEvents: ScheduleEvent[] = [];

    if (isRecurring && repeatDays.length > 0 && repeatUntil >= date) {
      const cur = new Date(`${date}T00:00:00`);
      const end = new Date(`${repeatUntil}T00:00:00`);
      let idx = 0;
      while (cur <= end && idx < 365) {
        if (repeatDays.includes(cur.getDay())) {
          const y = cur.getFullYear();
          const m = String(cur.getMonth() + 1).padStart(2, "0");
          const d = String(cur.getDate()).padStart(2, "0");
          newEvents.push({
            id: `ev-${Date.now()}-${idx}`,
            title: title.trim(),
            date: `${y}-${m}-${d}`,
            startTime: noTime ? "" : startTime,
            endTime: noTime ? "" : endTime,
            category,
            people: people.trim() || "-",
            details: details.trim() || "-",
          });
        }
        cur.setDate(cur.getDate() + 1);
        idx++;
      }
    } else {
      newEvents.push({
        id: `ev-${Date.now()}`,
        title: title.trim(),
        date,
        startTime: noTime ? "" : startTime,
        endTime: noTime ? "" : endTime,
        category,
        people: people.trim() || "-",
        details: details.trim() || "-",
      });
    }

    if (newEvents.length === 0) return;

    let nextTransactions = [...data.transactions];
    let nextAccounts = [...data.accounts];

    const parsedAmount = parseFloat(linkAmount);
    if (linkFinance && !isNaN(parsedAmount) && parsedAmount > 0) {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const nowTimeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

      const finishedEvents = newEvents.filter(
        (ev) =>
          ev.date < todayStr ||
          (ev.date === todayStr && (!ev.endTime || ev.endTime <= nowTimeStr))
      );

      if (finishedEvents.length > 0) {
        const createdTx: Transaction[] = finishedEvents.map((ev, i) => ({
          id: `tx-ev-${Date.now()}-${i}`,
          date: ev.date,
          type: "income",
          amount: parsedAmount,
          accountId: linkAccountId,
          mainCategory: "Side Hustle & Teaching",
          category: "Tutoring / Teaching",
          note: `${ev.title}${ev.people !== "-" ? ` (${ev.people})` : ""}`,
        }));
        const totalAdded = parsedAmount * finishedEvents.length;
        nextTransactions = [...createdTx, ...nextTransactions];
        nextAccounts = nextAccounts.map((acc) =>
          acc.id === linkAccountId
            ? { ...acc, balance: acc.balance + totalAdded }
            : acc
        );
      }
    }

    onUpdate({
      ...data,
      accounts: nextAccounts,
      transactions: nextTransactions,
      events: [...data.events, ...newEvents],
    });
    setSelectedDate(newEvents[0].date);
    setTitle("");
    setPeople("");
    setDetails("");
    setLinkFinance(false);
    setLinkAmount("");
  };

  const handleDeleteEvent = (id: string) => {
    onUpdate({
      ...data,
      events: data.events.filter((ev) => ev.id !== id),
    });
  };

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Legend & Filter */}
      <div className="bg-white rounded-2xl p-4 border border-[#767B91] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              filterCat === "all"
                ? "bg-[#003844] text-white border-[#003844]"
                : "bg-[#F7F0F0] text-[#003844] border-[#767B91]/60"
            }`}
          >
            All
          </button>
          {(Object.keys(CATEGORY_CONFIG) as ScheduleCategory[]).map((cat) => {
            const cfg = CATEGORY_CONFIG[cat];
            const active = filterCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  cfg.badgeClass
                } ${active ? "ring-2 ring-[#003844]" : "opacity-85 hover:opacity-100"}`}
              >
                <span className={`w-2 h-2 rounded-full ${cfg.dotClass}`} />
                {cfg.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSyncOldTeaching}
            className="px-3 py-1.5 rounded-lg bg-[#FFE0B5] text-[#003844] text-xs font-semibold border border-[#003844]/20 hover:bg-[#FFE0B5]/80 transition-colors"
            title="Sync old teaching events (Aii, Fifa, Leo, 2K, 2M) to KBANK 2"
          >
            Sync Old Teaching Income
          </button>
          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
            className="p-1.5 rounded-lg border border-[#767B91] hover:bg-[#F7F0F0]"
          >
            <ChevronLeft className="w-4 h-4 text-[#003844]" />
          </button>
          <span className="text-sm font-semibold text-[#003844] min-w-[140px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
            className="p-1.5 rounded-lg border border-[#767B91] hover:bg-[#F7F0F0]"
          >
            <ChevronRight className="w-4 h-4 text-[#003844]" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-[#767B91]">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#767B91] mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((dayStr, idx) => {
              if (!dayStr) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[88px] rounded-xl bg-[#F7F0F0]/50"
                  />
                );
              }
              const dayNum = parseInt(dayStr.split("-")[2], 10);
              const dayEvents = filteredEvents.filter((e) => e.date === dayStr);
              const dayDeadlines = data.todos.filter(
                (t) =>
                  t.deadline === dayStr &&
                  (filterCat === "all" || t.category === filterCat)
              );
              const isSelected = dayStr === selectedDate;

              return (
                <button
                  key={dayStr}
                  type="button"
                  onClick={() => {
                    setSelectedDate(dayStr);
                    setDate(dayStr);
                  }}
                  className={`min-h-[115px] p-2 rounded-xl border text-left flex flex-col transition-all ${
                    isSelected
                      ? "border-[#003844] bg-[#767B91]/25 ring-1 ring-[#003844]"
                      : "border-[#767B91]/40 bg-[#F7F0F0]/30 hover:bg-[#F7F0F0]"
                  }`}
                >
                  <span className="text-xs font-semibold text-[#003844] mb-1">
                    {dayNum}
                  </span>
                  <div className="space-y-1 w-full">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[11px] leading-snug px-1.5 py-0.5 rounded border wrap-break-word ${
                          CATEGORY_CONFIG[ev.category].badgeClass
                        }`}
                      >
                        {ev.startTime ? `${ev.startTime} ` : ""}{ev.title}
                      </div>
                    ))}
                    {dayDeadlines.length > 0 && (
                      <div className="text-[11px] leading-snug px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                        📌 Due: {dayDeadlines.length}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Day Details + Add Form */}
        <div className="lg:col-span-4 space-y-6">
          {/* Selected Day Agenda */}
          <div className="bg-white rounded-2xl p-5 border border-[#767B91]">
            <h3 className="text-sm font-semibold text-[#003844] mb-3 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-[#003844]" />
              Agenda for {selectedDate}
            </h3>

            {selectedDayEvents.length === 0 && selectedDayDeadlines.length === 0 ? (
              <p className="text-xs text-[#767B91] py-3">
                No events or deadlines scheduled for this day
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-3 rounded-xl border ${
                      CATEGORY_CONFIG[ev.category].badgeClass
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                          {CATEGORY_CONFIG[ev.category].label}
                        </span>
                        <h4 className="text-sm font-bold">{ev.title}</h4>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditEvent(ev)}
                          className="p-1 opacity-60 hover:opacity-100"
                          title="Edit event"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev.id)}
                          className="p-1 opacity-60 hover:opacity-100"
                          title="Delete event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 space-y-1 text-xs opacity-90">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {ev.startTime
                            ? `${ev.startTime} - ${ev.endTime}`
                            : "All Day / No specific time"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 shrink-0" />
                        <span>People: {ev.people}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{ev.details}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {selectedDayDeadlines.map((td) => (
                  <div
                    key={td.id}
                    className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs"
                  >
                    <span className="font-semibold text-rose-900">
                      📌 To-Do Due: {td.title}
                    </span>
                    <div className="text-rose-700 mt-0.5">
                      Source: {CATEGORY_CONFIG[td.category].label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add / Edit Event Form */}
          <div className="bg-white rounded-2xl p-5 border border-[#767B91]">
            <h3 className="text-sm font-semibold text-[#003844] mb-3 flex items-center gap-2">
              {editingId ? (
                <Pencil className="w-4 h-4 text-[#003844]" />
              ) : (
                <Plus className="w-4 h-4 text-[#003844]" />
              )}
              {editingId ? "Edit Schedule" : "Add Schedule / Appointment"}
            </h3>
            <form onSubmit={handleAddEvent} className="space-y-3">
              {editingId && (
                <div className="p-2.5 rounded-xl bg-[#FFE0B5]/40 border border-[#003844]/20 space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#003844]">
                    Edit Scope:
                  </div>
                  <div className="flex gap-3 text-xs text-[#003844]">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="editScope"
                        checked={editScope === "single"}
                        onChange={() => setEditScope("single")}
                        className="text-[#003844]"
                      />
                      This event only
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="editScope"
                        checked={editScope === "series"}
                        onChange={() => setEditScope("series")}
                        className="text-[#003844]"
                      />
                      All matching series
                    </label>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-xs text-[#767B91] mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Tutoring, Team Sync, Doctor..."
                  className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-sm focus:outline-none focus:border-[#003844]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-[#767B91] mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ScheduleCategory)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-xs"
                  >
                    <option value="study">Study (Gray)</option>
                    <option value="work">Main Work (Green)</option>
                    <option value="teaching">Teaching (Light Orange)</option>
                    <option value="personal">Personal / Ad-hoc (Light Pink)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#767B91] mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-medium text-[#003844] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noTime}
                    onChange={(e) => setNoTime(e.target.checked)}
                    className="rounded border-[#767B91] text-[#003844]"
                  />
                  All Day / No specific time
                </label>

                {!noTime && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-[#767B91] mb-1">Start Time</label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#767B91] mb-1">End Time</label>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Recurring Toggle */}
              <div className="p-3 rounded-xl bg-[#F7F0F0]/60 border border-[#767B91]/60 space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-medium text-[#003844] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="rounded border-[#767B91] text-[#003844]"
                  />
                  Repeat Weekly (Batch Add)
                </label>

                {isRecurring && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-wrap gap-1">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (dayLabel, dayIdx) => {
                          const active = repeatDays.includes(dayIdx);
                          return (
                            <button
                              key={dayLabel}
                              type="button"
                              onClick={() => toggleRepeatDay(dayIdx)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                                active
                                  ? "bg-[#003844] text-white border-[#003844]"
                                  : "bg-white text-[#003844] border-[#767B91]"
                              }`}
                            >
                              {dayLabel}
                            </button>
                          );
                        }
                      )}
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#767B91] mb-1">
                        Repeat Until
                      </label>
                      <input
                        type="date"
                        required={isRecurring}
                        value={repeatUntil}
                        onChange={(e) => setRepeatUntil(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#767B91] bg-white text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#767B91] mb-1">People Involved</label>
                <input
                  type="text"
                  value={people}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPeople(val);
                    const autoAmt = detectTutoringRule(val, title);
                    if (autoAmt !== null) {
                      setLinkFinance(true);
                      setLinkAmount(String(autoAmt));
                      setLinkAccountId("kbank-2");
                    }
                  }}
                  placeholder="e.g., Aii, MJ, Leo, Fifa, 2K, 2M..."
                  className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-sm"
                />
              </div>

              {/* Link to Finance (Auto Income) */}
              {!editingId && (
                <div className="p-3 rounded-xl bg-[#FFE0B5]/35 border border-[#003844]/20 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#003844] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={linkFinance}
                      onChange={(e) => setLinkFinance(e.target.checked)}
                      className="rounded border-[#767B91] text-[#003844]"
                    />
                    Auto-add Income to Finance
                  </label>
                  {linkFinance && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="block text-[11px] text-[#767B91] mb-1">
                          Amount (THB)
                        </label>
                        <input
                          type="number"
                          min="1"
                          step="any"
                          value={linkAmount}
                          onChange={(e) => setLinkAmount(e.target.value)}
                          placeholder="600"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#767B91] bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#767B91] mb-1">
                          To Account
                        </label>
                        <select
                          value={linkAccountId}
                          onChange={(e) =>
                            setLinkAccountId(e.target.value as AccountId)
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#767B91] bg-white text-xs"
                        >
                          {data.accounts.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.shortName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs text-[#767B91] mb-1">Details</label>
                <textarea
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Things to prepare or notes..."
                  className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-sm"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#003844] hover:bg-[#003844] text-white font-medium text-sm transition-colors"
                >
                  {editingId ? "Save Changes" : "Add to Schedule"}
                </button>
                {editingId && (
                  <>
                    <button
                      type="button"
                      onClick={handleDeleteSeries}
                      className="px-3 py-2.5 rounded-xl bg-[#6B2737] text-white font-medium text-xs hover:opacity-90"
                      title="Delete all events with this title & category"
                    >
                      Delete Series
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3 py-2.5 rounded-xl border border-[#767B91] text-[#003844] font-medium text-sm hover:bg-[#F7F0F0]"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
