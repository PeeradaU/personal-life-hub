"use client";

import React, { useState, useMemo } from "react";
import { HubData, ScheduleCategory, TodoItem, TodoStatus } from "@/types/hub";
import { CATEGORY_CONFIG } from "./ScheduleModule";
import {
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  StickyNote,
  Trash2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Pencil,
} from "lucide-react";

interface TodoModuleProps {
  data: HubData;
  onUpdate: (next: HubData) => void;
}

export default function TodoModule({ data, onUpdate }: TodoModuleProps) {
  const [filterCat, setFilterCat] = useState<ScheduleCategory | "all">("all");
  const [filterStatus, setFilterStatus] = useState<TodoStatus | "all">("all");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedTodoId, setSelectedTodoId] = useState<string | null>(
    data.todos[0]?.id || null
  );

  // New Todo form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ScheduleCategory>("work");
  const [deadline, setDeadline] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [doDate, setDoDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [people, setPeople] = useState("");
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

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

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const filteredTodos = useMemo(() => {
    return data.todos
      .filter((t) => filterCat === "all" || t.category === filterCat)
      .filter((t) => filterStatus === "all" || t.status === filterStatus)
      .filter(
        (t) =>
          !selectedDate ||
          t.deadline === selectedDate ||
          t.doDate === selectedDate
      )
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [data.todos, filterCat, filterStatus, selectedDate]);

  const selectedTodo = useMemo(
    () => data.todos.find((t) => t.id === selectedTodoId) || null,
    [data.todos, selectedTodoId]
  );

  const handleEditTodo = (td: TodoItem) => {
    setEditingId(td.id);
    setTitle(td.title);
    setCategory(td.category);
    setDeadline(td.deadline);
    setDoDate(td.doDate);
    setPeople(td.people || "");
    setNotes(td.notes || "");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setPeople("");
    setNotes("");
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingId) {
      onUpdate({
        ...data,
        todos: data.todos.map((t) =>
          t.id === editingId
            ? {
                ...t,
                title: title.trim(),
                category,
                deadline,
                doDate,
                people: people.trim() || undefined,
                notes: notes.trim(),
              }
            : t
        ),
      });
      setSelectedTodoId(editingId);
      handleCancelEdit();
      return;
    }

    const newTodo: TodoItem = {
      id: `td-${Date.now()}`,
      title: title.trim(),
      category,
      deadline,
      doDate,
      status: "todo",
      people: people.trim() || undefined,
      notes: notes.trim(),
    };
    onUpdate({
      ...data,
      todos: [newTodo, ...data.todos],
    });
    setSelectedTodoId(newTodo.id);
    setTitle("");
    setPeople("");
    setNotes("");
  };

  const handleStatusChange = (id: string, status: TodoStatus) => {
    onUpdate({
      ...data,
      todos: data.todos.map((t) => (t.id === id ? { ...t, status } : t)),
    });
  };

  const handleUpdateNotes = (id: string, nextNotes: string) => {
    onUpdate({
      ...data,
      todos: data.todos.map((t) => (t.id === id ? { ...t, notes: nextNotes } : t)),
    });
  };

  const handleDeleteTodo = (id: string) => {
    onUpdate({
      ...data,
      todos: data.todos.filter((t) => t.id !== id),
    });
    if (selectedTodoId === id) {
      setSelectedTodoId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#767B91] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              filterCat === "all"
                ? "bg-[#003844] text-white border-[#003844]"
                : "bg-[#F7F0F0] text-[#003844] border-[#767B91]/60"
            }`}
          >
            All Sources
          </button>
          {(Object.keys(CATEGORY_CONFIG) as ScheduleCategory[]).map((cat) => {
            const cfg = CATEGORY_CONFIG[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                  cfg.badgeClass
                } ${filterCat === cat ? "ring-2 ring-[#003844]" : "opacity-80"}`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 bg-[#F7F0F0] p-1 rounded-xl border border-[#767B91]/60">
          {(
            [
              { id: "all", label: "All" },
              { id: "todo", label: "To Do" },
              { id: "doing", label: "In Progress" },
              { id: "done", label: "Done" },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setFilterStatus(st.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === st.id
                  ? "bg-[#003844] text-white"
                  : "text-[#003844] hover:bg-[#767B91]/30"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Todo Calendar View */}
      <div className="bg-white rounded-2xl p-5 border border-[#767B91]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#003844]" />
            <h3 className="text-base font-semibold text-[#003844]">
              Deadline & Do-Date Calendar
            </h3>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="ml-2 px-2.5 py-0.5 rounded-full bg-[#767B91]/30 text-[#003844] text-xs font-medium hover:bg-[#767B91]/50"
              >
                Show All (Clear {selectedDate})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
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
                  className="min-h-[72px] rounded-xl bg-[#F7F0F0]/50"
                />
              );
            }
            const dayNum = parseInt(dayStr.split("-")[2], 10);
            const dayDeadlines = data.todos.filter(
              (t) =>
                t.deadline === dayStr &&
                (filterCat === "all" || t.category === filterCat)
            );
            const dayDoDates = data.todos.filter(
              (t) =>
                t.doDate === dayStr &&
                (filterCat === "all" || t.category === filterCat)
            );
            const isSelected = dayStr === selectedDate;

            return (
              <button
                key={dayStr}
                type="button"
                onClick={() =>
                  setSelectedDate(isSelected ? null : dayStr)
                }
                className={`min-h-[72px] p-1.5 rounded-xl border text-left flex flex-col transition-all ${
                  isSelected
                    ? "border-[#003844] bg-[#767B91]/25 ring-1 ring-[#003844]"
                    : "border-[#767B91]/40 bg-[#F7F0F0]/40 hover:bg-[#F7F0F0]"
                }`}
              >
                <span className="text-xs font-semibold text-[#003844] mb-1">
                  {dayNum}
                </span>
                <div className="space-y-1 w-full overflow-hidden">
                  {dayDeadlines.slice(0, 2).map((td) => (
                    <div
                      key={`dl-${td.id}`}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 truncate"
                    >
                      📌 Due: {td.title}
                    </div>
                  ))}
                  {dayDoDates.slice(0, 2).map((td) => (
                    <div
                      key={`do-${td.id}`}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-[#767B91]/40 text-[#003844] truncate"
                    >
                      📝 Do: {td.title}
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Task List + Add Todo */}
        <div className="lg:col-span-7 space-y-6">
          {/* Task List */}
          <div className="bg-white rounded-2xl p-5 border border-[#767B91]">
            <h3 className="text-base font-semibold text-[#003844] mb-4">
              Tasks & Appointments ({filteredTodos.length})
            </h3>

            {filteredTodos.length === 0 ? (
              <p className="text-sm text-[#767B91] py-6 text-center">
                No tasks found for this filter or date
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredTodos.map((td) => {
                  const cfg = CATEGORY_CONFIG[td.category];
                  const isSelected = td.id === selectedTodoId;
                  return (
                    <div
                      key={td.id}
                      onClick={() => setSelectedTodoId(td.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? "border-[#003844] bg-[#767B91]/20 ring-1 ring-[#003844]"
                          : "border-[#767B91]/50 bg-[#F7F0F0]/40 hover:bg-[#F7F0F0]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const next: TodoStatus =
                                td.status === "done"
                                  ? "todo"
                                  : td.status === "todo"
                                  ? "doing"
                                  : "done";
                              handleStatusChange(td.id, next);
                            }}
                            className="mt-0.5 text-[#003844] hover:text-[#003844]"
                            title="Toggle status"
                          >
                            {td.status === "done" ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : td.status === "doing" ? (
                              <Clock className="w-5 h-5 text-amber-500" />
                            ) : (
                              <Circle className="w-5 h-5" />
                            )}
                          </button>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm font-semibold ${
                                  td.status === "done"
                                    ? "line-through text-[#767B91]"
                                    : "text-[#003844]"
                                }`}
                              >
                                {td.title}
                              </span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${cfg.badgeClass}`}
                              >
                                {cfg.label}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#767B91]">
                              <span className="inline-flex items-center gap-1">
                                <CalendarClock className="w-3.5 h-3.5 text-rose-500" />
                                Due: <strong className="text-[#003844]">{td.deadline}</strong>
                              </span>
                              <span>
                                Do Date: <strong className="text-[#003844]">{td.doDate}</strong>
                              </span>
                              {td.people && <span>People: {td.people}</span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditTodo(td);
                            }}
                            className="p-1 text-[#767B91] hover:text-[#003844]"
                            title="Edit task"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTodo(td.id);
                            }}
                            className="p-1 text-[#767B91] hover:text-rose-600"
                            title="Delete task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add / Edit Todo Form */}
          <div className="bg-white rounded-2xl p-5 border border-[#767B91]">
            <h3 className="text-sm font-semibold text-[#003844] mb-3 flex items-center gap-2">
              {editingId ? (
                <Pencil className="w-4 h-4 text-[#003844]" />
              ) : (
                <Plus className="w-4 h-4 text-[#003844]" />
              )}
              {editingId ? "Edit To-Do" : "Add To-Do / Ad-hoc Appointment"}
            </h3>
            <form onSubmit={handleAddTodo} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#767B91] mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Submit report, Meet client..."
                    className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#767B91] mb-1">Source</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ScheduleCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-sm"
                  >
                    <option value="study">Study</option>
                    <option value="work">Main Work</option>
                    <option value="teaching">Teaching</option>
                    <option value="personal">Personal / Ad-hoc</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#767B91] mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#767B91] mb-1">
                    Do Date (Planned)
                  </label>
                  <input
                    type="date"
                    required
                    value={doDate}
                    onChange={(e) => setDoDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#767B91] mb-1">People</label>
                  <input
                    type="text"
                    value={people}
                    onChange={(e) => setPeople(e.target.value)}
                    placeholder="Optional..."
                    className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#767B91] mb-1">
                  Work Notes (Separate from Calendar)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Write sub-tasks or checklist here..."
                  className="w-full px-3 py-2 rounded-xl border border-[#767B91] bg-[#F7F0F0]/40 text-sm"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#003844] hover:bg-[#003844] text-white font-medium text-sm transition-colors"
                >
                  {editingId ? "Save Changes" : "Add To-Do"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2.5 rounded-xl border border-[#767B91] text-[#003844] font-medium text-sm hover:bg-[#F7F0F0]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Right: Dedicated Work Notes Panel */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl p-5 border border-[#767B91] sticky top-20">
            <div className="flex items-center gap-2 mb-3">
              <StickyNote className="w-4 h-4 text-[#003844]" />
              <h3 className="text-base font-semibold text-[#003844]">
                Work Notes (Sub-tasks & Details)
              </h3>
            </div>

            {selectedTodo ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-[#F7F0F0] border border-[#767B91]/60">
                  <div className="text-xs text-[#767B91]">
                    {CATEGORY_CONFIG[selectedTodo.category].label} • Due{" "}
                    {selectedTodo.deadline}
                  </div>
                  <div className="text-sm font-bold text-[#003844] mt-0.5">
                    {selectedTodo.title}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#767B91] mb-1.5">
                    Notes / Checklist (Auto-saved)
                  </label>
                  <textarea
                    rows={10}
                    value={selectedTodo.notes}
                    onChange={(e) =>
                      handleUpdateNotes(selectedTodo.id, e.target.value)
                    }
                    placeholder="Write detailed sub-tasks for this item..."
                    className="w-full p-3 rounded-xl border border-[#767B91] bg-[#F7F0F0]/30 text-sm leading-relaxed focus:outline-none focus:border-[#003844]"
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#767B91] py-8 text-center">
                Select a task on the left to view or edit its work notes
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
