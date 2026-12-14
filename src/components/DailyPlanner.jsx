import { useState, useEffect, useCallback, useMemo } from "react";
import api, { getApiErrorMessage } from "../services/api";

function DailyPlanner() {
    const [task, setTask] = useState("");
    const [tasks, setTasks] = useState([]);
    const [filter, setFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await api.get("/api/tasks/all");
            setTasks(response.data || []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load planner tasks."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(fetchTasks);
    }, [fetchTasks]);

    const addTask = async (e) => {
        e.preventDefault();
        if (task.trim() === "") {
            setError("Please enter a task description.");
            return;
        }
        try {
            setError("");
            await api.post("/api/tasks/save", { text: task.trim(), done: false });
            setTask("");
            await fetchTasks();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to save this task."));
        }
    };

    const toggleTask = async (item) => {
        try {
            setError("");
            await api.put("/api/tasks/update", {
                id: item.id,
                text: item.text,
                done: !item.done,
            });
            await fetchTasks();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to update this task."));
        }
    };

    const deleteTask = async (id) => {
        try {
            setError("");
            await api.delete(`/api/tasks/delete/${id}`);
            await fetchTasks();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete this task."));
        }
    };

    const completedCount = tasks.filter((t) => t.done).length;
    const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

    const visibleTasks = useMemo(() => {
        if (filter === "PENDING") return tasks.filter((t) => !t.done);
        if (filter === "DONE") return tasks.filter((t) => t.done);
        return tasks;
    }, [tasks, filter]);

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Daily Planner</h1>
                    <p>Plan your study goals and track daily completion ({completedCount}/{tasks.length} done · {pct}%)</p>
                </div>
            </header>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}

            <section className="saas-card" style={{ marginBottom: "20px" }}>
                <form className="form-grid" onSubmit={addTask}>
                    <input
                        className="saas-input"
                        style={{ flex: 1, minWidth: "240px" }}
                        value={task}
                        placeholder="Add today's study task (e.g., Revise SQL Joins + 5 Array problems)"
                        onChange={(e) => setTask(e.target.value)}
                    />
                    <button type="submit" className="btn-primary">+ Add Task</button>
                </form>

                <div style={{ marginTop: "14px", height: "7px", background: "var(--bg-soft)", borderRadius: "999px", overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: "var(--primary-gradient)", transition: "width 0.3s ease" }} />
                </div>
            </section>

            <section className="saas-card">
                <div className="table-toolbar">
                    <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>Tasks Checklist</h2>
                    <div className="filter-pills">
                        {[
                            { key: "ALL", label: `All (${tasks.length})` },
                            { key: "PENDING", label: `Pending (${tasks.length - completedCount})` },
                            { key: "DONE", label: `Done (${completedCount})` },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                className={`filter-pill ${filter === tab.key ? "active" : ""}`}
                                onClick={() => setFilter(tab.key)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading && <p className="card-sub">Loading tasks...</p>}
                {!loading && visibleTasks.length === 0 && (
                    <div className="empty-state">No tasks in this view. Add one above to get started.</div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {visibleTasks.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "12px",
                                padding: "12px 14px",
                                borderRadius: "12px",
                                border: "1px solid var(--border)",
                                background: item.done ? "var(--bg-soft)" : "var(--bg-card)",
                            }}
                        >
                            <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", flex: 1 }}>
                                <input
                                    type="checkbox"
                                    checked={item.done}
                                    onChange={() => toggleTask(item)}
                                    style={{ width: "17px", height: "17px", accentColor: "var(--primary)" }}
                                />
                                <span style={{
                                    fontWeight: 600,
                                    fontSize: "14px",
                                    textDecoration: item.done ? "line-through" : "none",
                                    color: item.done ? "var(--muted)" : "var(--ink)",
                                }}>
                                    {item.text}
                                </span>
                            </label>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span className={`status-badge ${item.done ? "green" : "amber"}`}>
                                    {item.done ? "Completed" : "Pending"}
                                </span>
                                <button type="button" className="btn-danger-soft" onClick={() => deleteTask(item.id)}>
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default DailyPlanner;
