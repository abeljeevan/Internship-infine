import { useState, useEffect, useContext, createContext, useRef } from "react";

// ─────────────────────────────────────────────
// CONTEXT  (useContext – global state)
// ─────────────────────────────────────────────
const TaskContext = createContext(null);

function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("student_tasks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // useEffect – sync to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem("student_tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (task) => {
    setTasks((prev) => [
      ...prev,
      { ...task, id: Date.now(), status: "Pending", createdAt: new Date().toISOString() },
    ]);
  };

  const updateTask = (id, updated) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updated } : t)));
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleStatus = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === "Completed" ? "Pending" : "Completed" } : t
      )
    );
  };

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask, toggleStatus }}>
      {children}
    </TaskContext.Provider>
  );
}

// ─────────────────────────────────────────────
// PRIORITY CONFIG
// ─────────────────────────────────────────────
const PRIORITY = {
  High:   { dot: "#ef4444", badge: "bg-red-100 text-red-700 border border-red-200" },
  Medium: { dot: "#f59e0b", badge: "bg-amber-100 text-amber-700 border border-amber-200" },
  Low:    { dot: "#22c55e", badge: "bg-emerald-100 text-emerald-700 border border-emerald-200" },
};

// ─────────────────────────────────────────────
// HEADER COMPONENT
// ─────────────────────────────────────────────
function Header({ onAdd }) {
  const { tasks } = useContext(TaskContext);
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const total = tasks.length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <header className="relative overflow-hidden rounded-3xl mb-8"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%)" }}>
      {/* decorative blobs */}
      <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, #6366f1, transparent)", transform: "translate(30%, -30%)" }} />
      <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, #8b5cf6, transparent)", transform: "translate(-30%, 30%)" }} />

      <div className="relative z-10 px-8 py-8 flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="text-indigo-400 text-sm font-semibold tracking-widest uppercase" style={{ fontFamily: "'DM Mono', monospace" }}>
              Student Task Manager
            </span>
          </div>
          <h1 className="text-4xl font-black text-white mt-2 leading-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            My Academic<br />
            <span style={{ WebkitTextStroke: "2px #6366f1", color: "transparent" }}>Dashboard</span>
          </h1>

          {/* Progress bar */}
          {total > 0 && (
            <div className="mt-4 max-w-xs">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">{completed} of {total} done</span>
                <span className="text-indigo-400 font-bold">{pct}%</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: "linear-gradient(90deg, #6366f1, #a78bfa)" }} />
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-4">
          {[
            { label: "Total", val: total, color: "#6366f1" },
            { label: "Pending", val: tasks.filter((t) => t.status === "Pending").length, color: "#f59e0b" },
            { label: "Done", val: completed, color: "#22c55e" },
          ].map((s) => (
            <div key={s.label} className="text-center px-5 py-4 rounded-2xl backdrop-blur-sm"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div className="text-3xl font-black" style={{ color: s.color, fontFamily: "'Playfair Display', serif" }}>{s.val}</div>
              <div className="text-slate-400 text-xs mt-0.5 font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        <button onClick={onAdd}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-white transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 8px 32px rgba(99,102,241,0.4)", fontFamily: "'DM Mono', monospace", fontSize: "0.85rem", letterSpacing: "0.05em" }}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          NEW TASK
        </button>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────
// FILTER SECTION COMPONENT
// ─────────────────────────────────────────────
function FilterSection({ filter, setFilter, search, setSearch }) {
  const filters = ["All", "Pending", "Completed"];
  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      {/* Search */}
      <div className="relative flex-1">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm outline-none transition-all"
          style={{ background: "#1e293b", border: "1px solid #334155", color: "#e2e8f0", fontFamily: "'DM Mono', monospace" }}
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {/* Filter pills */}
      <div className="flex gap-2 p-1 rounded-2xl" style={{ background: "#1e293b", border: "1px solid #334155" }}>
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
            style={
              filter === f
                ? { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", fontFamily: "'DM Mono', monospace", fontSize: "0.78rem", letterSpacing: "0.05em" }
                : { color: "#94a3b8", fontFamily: "'DM Mono', monospace", fontSize: "0.78rem", letterSpacing: "0.05em" }
            }>
            {f.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// TASK FORM COMPONENT (Create + Edit)
// ─────────────────────────────────────────────
function TaskForm({ editTask, onClose }) {
  const { addTask, updateTask } = useContext(TaskContext);
  const [form, setForm] = useState(
    editTask
      ? { name: editTask.name, description: editTask.description, priority: editTask.priority }
      : { name: "", description: "", priority: "Medium" }
  );
  const [errors, setErrors] = useState({});
  const nameRef = useRef(null);

  useEffect(() => { nameRef.current?.focus(); }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Task name is required.";
    else if (form.name.trim().length < 3) e.name = "Name must be at least 3 characters.";
    if (!form.description.trim()) e.description = "Description is required.";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editTask) updateTask(editTask.id, form);
    else addTask(form);
    onClose();
  };

  const field = (label, key, type = "text") => (
    <div>
      <label className="block text-xs font-bold mb-1.5 tracking-widest" style={{ color: "#94a3b8", fontFamily: "'DM Mono', monospace" }}>
        {label.toUpperCase()}
      </label>
      {type === "textarea" ? (
        <textarea rows={3}
          ref={key === "name" ? nameRef : undefined}
          className="w-full px-4 py-3 rounded-xl text-sm resize-none outline-none transition-all"
          style={{ background: "#0f172a", border: errors[key] ? "1px solid #ef4444" : "1px solid #334155", color: "#e2e8f0", fontFamily: "inherit" }}
          value={form[key]}
          onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: "" }); }}
        />
      ) : (
        <input
          ref={key === "name" ? nameRef : undefined}
          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
          style={{ background: "#0f172a", border: errors[key] ? "1px solid #ef4444" : "1px solid #334155", color: "#e2e8f0", fontFamily: "inherit" }}
          value={form[key]}
          onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: "" }); }}
        />
      )}
      {errors[key] && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
        {errors[key]}
      </p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}>
      <div className="w-full max-w-md rounded-3xl p-8 shadow-2xl" style={{ background: "#1e293b", border: "1px solid #334155" }}>
        {/* Modal header */}
        <div className="flex items-center justify-between mb-7">
          <div>
            <h2 className="text-2xl font-black text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
              {editTask ? "Edit Task" : "New Task"}
            </h2>
            <p className="text-slate-400 text-sm mt-0.5">{editTask ? "Update the task details below." : "Fill in the details to add a task."}</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-slate-700" style={{ color: "#94a3b8" }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="space-y-5">
          {field("Task Name", "name")}
          {field("Description", "description", "textarea")}

          {/* Priority selector */}
          <div>
            <label className="block text-xs font-bold mb-2 tracking-widest" style={{ color: "#94a3b8", fontFamily: "'DM Mono', monospace" }}>PRIORITY</label>
            <div className="flex gap-2">
              {["Low", "Medium", "High"].map((p) => (
                <button key={p} onClick={() => setForm({ ...form, priority: p })}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200"
                  style={
                    form.priority === p
                      ? { background: PRIORITY[p].dot + "20", color: PRIORITY[p].dot, border: `2px solid ${PRIORITY[p].dot}`, fontFamily: "'DM Mono', monospace", fontSize: "0.75rem" }
                      : { background: "#0f172a", color: "#64748b", border: "2px solid #334155", fontFamily: "'DM Mono', monospace", fontSize: "0.75rem" }
                  }>
                  <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: form.priority === p ? PRIORITY[p].dot : "#334155" }} />
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button onClick={onClose} className="flex-1 py-3 rounded-2xl font-bold text-sm transition-all hover:bg-slate-700"
            style={{ background: "#0f172a", color: "#94a3b8", border: "1px solid #334155", fontFamily: "'DM Mono', monospace", letterSpacing: "0.05em" }}>
            CANCEL
          </button>
          <button onClick={handleSubmit}
            className="flex-1 py-3 rounded-2xl font-bold text-sm text-white transition-all hover:scale-105 active:scale-95 shadow-lg"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", fontFamily: "'DM Mono', monospace", letterSpacing: "0.05em", boxShadow: "0 4px 20px rgba(99,102,241,0.4)" }}>
            {editTask ? "SAVE CHANGES" : "ADD TASK"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// TASK CARD COMPONENT
// ─────────────────────────────────────────────
function TaskCard({ task, onEdit }) {
  const { deleteTask, toggleStatus } = useContext(TaskContext);
  const [confirm, setConfirm] = useState(false);
  const done = task.status === "Completed";
  const p = PRIORITY[task.priority];

  return (
    <div className="rounded-2xl p-5 transition-all duration-300 hover:scale-[1.01] group"
      style={{
        background: done ? "rgba(30,41,59,0.5)" : "#1e293b",
        border: `1px solid ${done ? "#1e293b" : "#334155"}`,
        opacity: done ? 0.75 : 1,
      }}>
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Checkbox */}
          <button onClick={() => toggleStatus(task.id)}
            className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all"
            style={{ borderColor: done ? "#22c55e" : "#475569", background: done ? "#22c55e" : "transparent" }}>
            {done && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
          </button>

          <div className="min-w-0">
            <h3 className={`font-bold text-base leading-snug ${done ? "line-through text-slate-500" : "text-white"}`}
              style={{ fontFamily: "'Playfair Display', serif" }}>
              {task.name}
            </h3>
            <p className="text-slate-400 text-sm mt-1 line-clamp-2">{task.description}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={() => onEdit(task)}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors hover:bg-indigo-500/20"
            style={{ color: "#6366f1" }}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={() => setConfirm(true)}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors hover:bg-red-500/20"
            style={{ color: "#ef4444" }}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom row */}
      <div className="flex items-center justify-between mt-4 pt-3" style={{ borderTop: "1px solid #1e293b" }}>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${p.badge}`}>
            <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style={{ background: p.dot }} />
            {task.priority}
          </span>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${done ? "bg-emerald-900/40 text-emerald-400 border border-emerald-800" : "bg-amber-900/40 text-amber-400 border border-amber-800"}`}>
            {task.status}
          </span>
        </div>
        <span className="text-xs text-slate-600" style={{ fontFamily: "'DM Mono', monospace" }}>
          {new Date(task.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
        </span>
      </div>

      {/* Confirm delete */}
      {confirm && (
        <div className="mt-4 p-3.5 rounded-xl" style={{ background: "#0f172a", border: "1px solid #ef444440" }}>
          <p className="text-sm text-slate-300 mb-3">Delete this task permanently?</p>
          <div className="flex gap-2">
            <button onClick={() => setConfirm(false)}
              className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors"
              style={{ background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", fontFamily: "'DM Mono', monospace" }}>
              CANCEL
            </button>
            <button onClick={() => deleteTask(task.id)}
              className="flex-1 py-1.5 rounded-lg text-xs font-bold text-white transition-colors"
              style={{ background: "#ef4444", fontFamily: "'DM Mono', monospace" }}>
              DELETE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// TASK LIST COMPONENT
// ─────────────────────────────────────────────
function TaskList({ filter, search, onEdit }) {
  const { tasks } = useContext(TaskContext);

  const visible = tasks.filter((t) => {
    const matchFilter = filter === "All" || t.status === filter;
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  if (!tasks.length) return <EmptyState type="empty" />;
  if (!visible.length) return <EmptyState type="no-match" />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {visible.map((t) => <TaskCard key={t.id} task={t} onEdit={onEdit} />)}
    </div>
  );
}

// ─────────────────────────────────────────────
// EMPTY STATE COMPONENT
// ─────────────────────────────────────────────
function EmptyState({ type }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 rounded-3xl"
      style={{ background: "#1e293b", border: "1px dashed #334155" }}>
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
        {type === "empty"
          ? <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="#6366f1" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          : <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="#6366f1" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
      </div>
      <h3 className="text-lg font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
        {type === "empty" ? "No tasks yet" : "No tasks found"}
      </h3>
      <p className="text-slate-400 text-sm text-center max-w-xs">
        {type === "empty" ? 'Click "NEW TASK" to add your first task and start tracking.' : "Try adjusting your search or filter."}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
function App() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const handleEdit = (task) => { setEditTask(task); setShowForm(true); };
  const handleClose = () => { setShowForm(false); setEditTask(null); };
  const handleAdd = () => { setEditTask(null); setShowForm(true); };

  return (
    <TaskProvider>
      <div className="min-h-screen p-4 md:p-8" style={{ background: "#0f172a" }}>
        <div className="max-w-5xl mx-auto">
          <Header onAdd={handleAdd} />
          <FilterSection filter={filter} setFilter={setFilter} search={search} setSearch={setSearch} />
          <TaskList filter={filter} search={search} onEdit={handleEdit} />
        </div>
      </div>

      {showForm && <TaskForm editTask={editTask} onClose={handleClose} />}
    </TaskProvider>
  );
}

export default App;
