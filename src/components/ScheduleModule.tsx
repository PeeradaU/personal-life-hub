"use client";

import React, { useState, useMemo } from "react";
import { HubData, ScheduleCategory, ScheduleEvent } from "@/types/hub";
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FileText,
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

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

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
            startTime,
            endTime,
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
        startTime,
        endTime,
        category,
        people: people.trim() || "-",
        details: details.trim() || "-",
      });
    }

    if (newEvents.length === 0) return;

    onUpdate({
      ...data,
      events: [...data.events, ...newEvents],
    });
    setSelectedDate(newEvents[0].date);
    setTitle("");
    setPeople("");
    setDetails("");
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
      <div className="bg-white rounded-2xl p-4 border border-[#95ced5] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              filterCat === "all"
                ? "bg-[#4f999e] text-white border-[#4f999e]"
                : "bg-[#f7f4ea] text-[#13434a] border-[#95ced5]/60"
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
                } ${active ? "ring-2 ring-[#4f999e]" : "opacity-85 hover:opacity-100"}`}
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
            onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
            className="p-1.5 rounded-lg border border-[#95ced5] hover:bg-[#f7f4ea]"
          >
            <ChevronLeft className="w-4 h-4 text-[#13434a]" />
          </button>
          <span className="text-sm font-semibold text-[#13434a] min-w-[140px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
            className="p-1.5 rounded-lg border border-[#95ced5] hover:bg-[#f7f4ea]"
          >
            <ChevronRight className="w-4 h-4 text-[#13434a]" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-[#95ced5]">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#979b91] mb-2">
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
                    className="min-h-[88px] rounded-xl bg-[#f7f4ea]/50"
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
                  className={`min-h-[88px] p-1.5 rounded-xl border text-left flex flex-col transition-all ${
                    isSelected
                      ? "border-[#4f999e] bg-[#95ced5]/25 ring-1 ring-[#4f999e]"
                      : "border-[#95ced5]/40 bg-[#f7f4ea]/30 hover:bg-[#f7f4ea]"
                  }`}
                >
                  <span className="text-xs font-semibold text-[#13434a] mb-1">
                    {dayNum}
                  </span>
                  <div className="space-y-1 w-full overflow-hidden">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[10px] px-1.5 py-0.5 rounded border truncate ${
                          CATEGORY_CONFIG[ev.category].badgeClass
                        }`}
                      >
                        {ev.startTime} {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[10px] text-[#979b91] pl-1">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                    {dayDeadlines.length > 0 && (
                      <div className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 truncate">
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
          <div className="bg-white rounded-2xl p-5 border border-[#95ced5]">
            <h3 className="text-sm font-semibold text-[#13434a] mb-3 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-[#4f999e]" />
              Agenda for {selectedDate}
            </h3>

            {selectedDayEvents.length === 0 && selectedDayDeadlines.length === 0 ? (
              <p className="text-xs text-[#979b91] py-3">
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
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="p-1 opacity-60 hover:opacity-100"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 space-y-1 text-xs opacity-90">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {ev.startTime} - {ev.endTime}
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

          {/* Add Event Form */}
          <div className="bg-white rounded-2xl p-5 border border-[#95ced5]">
            <h3 className="text-sm font-semibold text-[#13434a] mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#4f999e]" />
              Add Schedule / Appointment
            </h3>
            <form onSubmit={handleAddEvent} className="space-y-3">
              <div>
                <label className="block text-xs text-[#979b91] mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Tutoring, Team Sync, Doctor..."
                  className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm focus:outline-none focus:border-[#4f999e]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ScheduleCategory)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-xs"
                  >
                    <option value="study">Study (Gray)</option>
                    <option value="work">Main Work (Green)</option>
                    <option value="teaching">Teaching (Light Orange)</option>
                    <option value="personal">Personal / Ad-hoc (Light Pink)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#979b91] mb-1">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-xs"
                  />
                </div>
              </div>

              {/* Recurring Toggle */}
              <div className="p-3 rounded-xl bg-[#f7f4ea]/60 border border-[#95ced5]/60 space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-medium text-[#13434a] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="rounded border-[#95ced5] text-[#4f999e]"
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
                                  ? "bg-[#4f999e] text-white border-[#4f999e]"
                                  : "bg-white text-[#13434a] border-[#95ced5]"
                              }`}
                            >
                              {dayLabel}
                            </button>
                          );
                        }
                      )}
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#979b91] mb-1">
                        Repeat Until
                      </label>
                      <input
                        type="date"
                        required={isRecurring}
                        value={repeatUntil}
                        onChange={(e) => setRepeatUntil(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#95ced5] bg-white text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#979b91] mb-1">People Involved</label>
                <input
                  type="text"
                  value={people}
                  onChange={(e) => setPeople(e.target.value)}
                  placeholder="e.g., Prof. Somchai, Client..."
                  className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[#979b91] mb-1">Details</label>
                <textarea
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Things to prepare or notes..."
                  className="w-full px-3 py-2 rounded-xl border border-[#95ced5] bg-[#f7f4ea]/40 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#4f999e] hover:bg-[#13434a] text-white font-medium text-sm transition-colors"
              >
                Add to Schedule
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
