import React, { useEffect, useRef, useState } from "react";
import "./App.css";

export default function App() {
  // theme: "light" | "dark" | "blue" | "pink" | "purple"
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("theme") || "light"; } catch { return "light"; }
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tasks")) || []; } catch { return []; }
  });
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState("all"); // all | done | pending

  // toast (optional undo)
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // persist tasks & theme
  useEffect(() => {
    try { localStorage.setItem("tasks", JSON.stringify(tasks)); } catch {}
  }, [tasks]);

  useEffect(() => {
    try { localStorage.setItem("theme", theme); } catch {}
  }, [theme]);

  // lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  const showToast = (text, undo) => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
      toastTimer.current = null;
    }
    setToast({ text, undo: undo || null });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    const newTask = { id: Date.now(), text, completed: false };
    setTasks(prev => [newTask, ...prev]);
    setInput("");
    showToast("Task added");
  };

  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    const deleted = tasks.find(t => t.id === id);
    setTasks(prev => prev.filter(t => t.id !== id));
    showToast("Task deleted", () => {
      // undo callback
      setTasks(prev => {
        if (prev.some(x => x.id === deleted.id)) return prev;
        return [deleted, ...prev];
      });
    });
  };

  const clearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
    showToast("Cleared completed");
  };

  const filtered = tasks.filter(t => {
    if (filter === "done") return t.completed;
    if (filter === "pending") return !t.completed;
    return true;
  });

  // theme swatches config
  const swatches = [
    { id: "light", label: "Light" },
    { id: "dark", label: "Dark" },
    { id: "blue", label: "Blue" },
    { id: "pink", label: "Pink" },
    { id: "purple", label: "Purple" },
  ];

  return (
    <div className={`page-root theme-${theme}`}>

      {/* Menu Button (fixed) */}
      <button
        className="menu-btn"
        aria-label="Open menu"
        onClick={() => setDrawerOpen(true)}
        style={{ zIndex: 4000 }}
      >
        ☰
      </button>

      {/* Drawer: fixed, overlaying from left; content is clipped inside */}
      <aside className={`drawer ${drawerOpen ? "open" : ""}`} role="dialog" aria-hidden={!drawerOpen}>
        <div className="drawer-inner">
          <button className="drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu">✕</button>

          <h3>Theme</h3>
          <div className="color-grid">
            {/* color swatches — set theme on click */}
            {swatches.map(s => (
              <button
                key={s.id}
                className={`color-swatch ${theme === s.id ? "active" : ""} sw-${s.id}`}
                onClick={() => setTheme(s.id)}
                title={s.label}
                aria-pressed={theme === s.id}
              />
            ))}

          </div>

          <h3 style={{ marginTop: 18 }}>Filters</h3>
          <div className="drawer-filters">
            <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All</button>
            <button className={filter === "done" ? "active" : ""} onClick={() => setFilter("done")}>Done</button>
            <button className={filter === "pending" ? "active" : ""} onClick={() => setFilter("pending")}>Pending</button>
          </div>

          <button
            className="drawer-clear"
            onClick={clearCompleted}
            disabled={!tasks.some(t => t.completed)}
            aria-disabled={!tasks.some(t => t.completed)}
          >
            Clear Completed
          </button>
        </div>
      </aside>

      {/* overlay that blurs the page while drawer is open; overlay sits below drawer */}
      {drawerOpen && <div className="overlay" onClick={() => setDrawerOpen(false)}></div>}

      {/* Centered content area — this does NOT move when drawer opens */}
      <main className="content-area" aria-live="polite">
        <div className="todo-card">
          <h1 className="title">To-Do List</h1>

          <div className="todo-inner">
            <div className="input-row">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
                placeholder="Add a new task and press Enter"
                aria-label="New task"
              />
              <button className="btn-add" onClick={addTask}>Add</button>
            </div>

            <div className="filter-row">
              <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All</button>
              <button className={filter === "done" ? "active" : ""} onClick={() => setFilter("done")}>Done</button>
              <button className={filter === "pending" ? "active" : ""} onClick={() => setFilter("pending")}>Pending</button>
            </div>

            <ul className="task-list">
              {filtered.length === 0 && <li className="empty">No tasks — add one!</li>}
              {filtered.map(task => (
                <li key={task.id} className="task-row">
                  <label className="task-left">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask ? toggleTask(task.id) : toggleTask(task.id)}
                      onClick={() => toggleTask(task.id)}
                    />
                    <span className={task.completed ? "task-done" : ""}>{task.text}</span>
                  </label>

                  <div className="task-actions">
                    <button className="delete-btn" onClick={() => deleteTask(task.id)} aria-label="Delete">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>

      {/* toast */}
      {toast && (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && <button className="undo" onClick={toast.undo}>Undo</button>}
        </div>
      )}
    </div>
  );
}
