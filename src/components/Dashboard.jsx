import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import { getStoredUser } from "../services/authService";
import { PreparationReportChart } from "./DsaChart";

const AVATAR_COLORS = ["#725df7", "#f97352", "#0ea5e9", "#10b981", "#f59e0b", "#6366f1"];

function Dashboard() {
    const storedUser = getStoredUser();

    const [summary, setSummary] = useState(null);
    const [progressList, setProgressList] = useState([]);
    const [sqlList, setSqlList] = useState([]);
    const [revisionList, setRevisionList] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    // UI controls
    const [activityTab, setActivityTab] = useState("ALL");
    const [logFilter, setLogFilter] = useState("ALL");
    const [search, setSearch] = useState("");
    const [showCustomize, setShowCustomize] = useState(false);
    const [visibleSections, setVisibleSections] = useState({
        overview: true,
        report: true,
        companies: true,
        activities: true,
        logs: true,
    });

    // Quick Add / Edit Modal
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTab, setModalTab] = useState("DSA");
    const [saving, setSaving] = useState(false);

    // DSA form
    const [easy, setEasy] = useState(0);
    const [medium, setMedium] = useState(0);
    const [hard, setHard] = useState(0);
    const [editDsaId, setEditDsaId] = useState(null);

    // SQL form
    const [sqlTopic, setSqlTopic] = useState("");
    const [sqlCount, setSqlCount] = useState(0);

    // Revision form
    const [revSubject, setRevSubject] = useState("");
    const [revTopic, setRevTopic] = useState("");

    // Task form
    const [taskText, setTaskText] = useState("");

    const searchInputRef = useRef(null);

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [summaryRes, dsaRes, sqlRes, revRes] = await Promise.all([
                api.get("/api/dashboard/summary"),
                api.get("/api/dsa/progress"),
                api.get("/api/sql/all"),
                api.get("/api/revision/all"),
            ]);
            setSummary(summaryRes.data);
            setProgressList(dsaRes.data || []);
            setSqlList(sqlRes.data || []);
            setRevisionList(revRes.data || []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load dashboard data."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(loadDashboard);
    }, [loadDashboard]);

    const displayName = useMemo(() => {
        const name = summary?.user?.name || storedUser?.name || storedUser?.email?.split("@")[0] || "Student";
        return name
            .replace(/[._-]/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
    }, [summary, storedUser]);

    // Derived metrics (falls back cleanly to fetched lists)
    const totalEasy = summary?.easy ?? progressList.reduce((s, i) => s + (i.easy || 0), 0);
    const totalMedium = summary?.medium ?? progressList.reduce((s, i) => s + (i.medium || 0), 0);
    const totalHard = summary?.hard ?? progressList.reduce((s, i) => s + (i.hard || 0), 0);
    const totalDsa = summary?.totalDsa ?? totalEasy + totalMedium + totalHard;
    const totalSql = summary?.totalSql ?? sqlList.reduce((s, i) => s + (i.queryCount || 0), 0);
    const totalRevisions = summary?.totalRevisions ?? revisionList.length;
    const streak = summary?.streak ?? 0;
    const tasksTotal = summary?.tasksTotal ?? 0;
    const tasksCompleted = summary?.tasksCompleted ?? 0;
    const taskPct = tasksTotal > 0 ? Math.round((tasksCompleted / tasksTotal) * 100) : 0;
    const readinessScore = summary?.readinessScore ?? Math.min(100, Math.floor(totalDsa * 0.3 + totalSql * 0.5 + totalRevisions * 2));

    const trend = useMemo(() => summary?.trend || [], [summary]);
    const companies = useMemo(() => summary?.companies || [], [summary]);
    const activities = useMemo(() => summary?.activities || [], [summary]);

    const filteredActivities = useMemo(() => {
        if (activityTab === "DSA_SQL") {
            return activities.filter((a) => a.type === "DSA" || a.type === "SQL" || a.type === "REVISION");
        }
        if (activityTab === "TASKS_CONTESTS") {
            return activities.filter((a) => a.type === "TASK" || a.type === "CONTEST");
        }
        return activities;
    }, [activities, activityTab]);

    // Unified Preparation Log rows
    const unifiedLogs = useMemo(() => {
        const rows = [
            ...progressList.map((d) => ({
                uid: `dsa-${d.id}`,
                id: d.id,
                category: "DSA",
                title: `DSA Session (${d.easy}E · ${d.medium}M · ${d.hard}H)`,
                date: d.createdDate || "Today",
                count: (d.easy || 0) + (d.medium || 0) + (d.hard || 0),
                unit: "Problems",
                status: (d.hard || 0) > 0 ? "Hard Included" : "Completed",
                raw: d,
            })),
            ...sqlList.map((s) => ({
                uid: `sql-${s.id}`,
                id: s.id,
                category: "SQL",
                title: s.topic || "SQL Practice",
                date: s.createdDate || "Recent",
                count: s.queryCount || 0,
                unit: "Queries",
                status: "Completed",
                raw: s,
            })),
            ...revisionList.map((r) => ({
                uid: `rev-${r.id}`,
                id: r.id,
                category: "REVISION",
                title: `${r.subject || "Subject"} — ${r.topic || "Topic"}`,
                date: r.createdDate || "Recent",
                count: 1,
                unit: "Topic",
                status: "Revised",
                raw: r,
            })),
        ].reverse();

        return rows.filter((row) => {
            if (logFilter !== "ALL" && row.category !== logFilter) return false;
            if (search.trim()) {
                const q = search.toLowerCase();
                return row.title.toLowerCase().includes(q) || row.category.toLowerCase().includes(q);
            }
            return true;
        });
    }, [progressList, sqlList, revisionList, logFilter, search]);

    // Mini pill bar heights
    const dsaMiniBars = useMemo(() => {
        const vals = trend.length ? trend.map((t) => t.dsa) : [2, 4, 3, 6, 5, 7, 4];
        const max = Math.max(1, ...vals);
        return vals.map((v) => Math.max(20, Math.round((v / max) * 100)));
    }, [trend]);

    const sqlMiniBars = useMemo(() => {
        const vals = trend.length ? trend.map((t) => t.sql + t.revisions) : [1, 3, 2, 5, 3, 4, 2];
        const max = Math.max(1, ...vals);
        return vals.map((v) => Math.max(20, Math.round((v / max) * 100)));
    }, [trend]);

    const openQuickAdd = (tab = "DSA") => {
        setEditDsaId(null);
        setEasy(0);
        setMedium(0);
        setHard(0);
        setSqlTopic("");
        setSqlCount(0);
        setRevSubject("");
        setRevTopic("");
        setTaskText("");
        setModalTab(tab);
        setModalOpen(true);
    };

    const handleEditDsa = (item) => {
        setEditDsaId(item.id);
        setEasy(item.easy);
        setMedium(item.medium);
        setHard(item.hard);
        setModalTab("DSA");
        setModalOpen(true);
    };

    const handleModalSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        setSaving(true);

        try {
            if (modalTab === "DSA") {
                const eVal = Math.max(0, Number(easy) || 0);
                const mVal = Math.max(0, Number(medium) || 0);
                const hVal = Math.max(0, Number(hard) || 0);
                if (eVal + mVal + hVal === 0) {
                    setError("Please enter at least 1 solved DSA question.");
                    setSaving(false);
                    return;
                }
                if (editDsaId) {
                    await api.put(`/api/dsa/update/${editDsaId}`, { easy: eVal, medium: mVal, hard: hVal });
                    setNotice("DSA progress updated.");
                } else {
                    await api.post("/api/dsa/save", { easy: eVal, medium: mVal, hard: hVal });
                    setNotice("DSA progress saved.");
                }
            } else if (modalTab === "SQL") {
                if (!sqlTopic.trim() || Number(sqlCount) <= 0) {
                    setError("Enter a SQL topic and a query count greater than 0.");
                    setSaving(false);
                    return;
                }
                await api.post("/api/sql/save", { topic: sqlTopic.trim(), queryCount: Number(sqlCount) });
                setNotice("SQL practice logged.");
            } else if (modalTab === "REVISION") {
                if (!revSubject.trim() || !revTopic.trim()) {
                    setError("Enter both subject and topic for revision.");
                    setSaving(false);
                    return;
                }
                await api.post("/api/revision/save", { subject: revSubject.trim(), topic: revTopic.trim() });
                setNotice("Revision saved.");
            } else if (modalTab === "TASK") {
                if (!taskText.trim()) {
                    setError("Enter a task description.");
                    setSaving(false);
                    return;
                }
                await api.post("/api/tasks/save", { text: taskText.trim(), done: false });
                setNotice("Task added to Daily Planner.");
            }

            setModalOpen(false);
            setEditDsaId(null);
            await loadDashboard();
        } catch (err) {
            setError(getApiErrorMessage(err, "Failed to save entry."));
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteLog = async (row) => {
        setError("");
        setNotice("");
        try {
            if (row.category === "DSA") {
                await api.delete(`/api/dsa/delete/${row.id}`);
            } else if (row.category === "SQL") {
                await api.delete(`/api/sql/delete/${row.id}`);
            } else if (row.category === "REVISION") {
                await api.delete(`/api/revision/delete/${row.id}`);
            }
            setNotice(`${row.category} entry removed.`);
            await loadDashboard();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete entry."));
        }
    };

    // SVG donut stroke calculation
    const donutRadius = 26;
    const donutCirc = 2 * Math.PI * donutRadius;
    const donutOffset = donutCirc - (taskPct / 100) * donutCirc;

    return (
        <div className="page-shell">
            {/* TOPBAR */}
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Hi, {displayName}</h1>
                    <p>Welcome back to PrepTrack 👋 · Placement Readiness: {readinessScore}%</p>
                </div>

                <div className="topbar-actions">
                    <button
                        type="button"
                        className="circle-action-btn"
                        title="Search logs"
                        aria-label="Search logs"
                        onClick={() => searchInputRef.current?.focus()}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="circle-action-btn"
                        title="Refresh data"
                        aria-label="Refresh data"
                        onClick={loadDashboard}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="23 4 23 10 17 10" />
                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                        </svg>
                    </button>

                    <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setShowCustomize((prev) => !prev)}
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
                            <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
                            <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
                        </svg>
                        Customize
                    </button>

                    <button type="button" className="btn-primary" onClick={() => openQuickAdd("DSA")}>
                        + Add New
                    </button>
                </div>
            </header>

            {showCustomize && (
                <div className="saas-card" style={{ marginBottom: "18px", padding: "14px 18px" }}>
                    <div className="table-toolbar" style={{ marginBottom: 0 }}>
                        <strong style={{ fontSize: "13px" }}>Visible Dashboard Widgets</strong>
                        <div className="filter-pills">
                            {Object.entries({
                                overview: "Overview KPIs",
                                report: "Preparation Report",
                                companies: "Target Companies",
                                activities: "Recent Activities",
                                logs: "Preparation Log",
                            }).map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={`filter-pill ${visibleSections[key] ? "active" : ""}`}
                                    onClick={() => setVisibleSections((prev) => ({ ...prev, [key]: !prev[key] }))}
                                >
                                    {visibleSections[key] ? "✓ " : ""}{label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {error && (
                <div className="alert-banner error" role="alert">
                    <span>{error}</span>
                    <button type="button" className="btn-sm btn-outline" onClick={loadDashboard}>Retry</button>
                </div>
            )}

            {notice && (
                <div className="alert-banner success" role="status">
                    <span>{notice}</span>
                    <button type="button" className="icon-btn-subtle" onClick={() => setNotice("")}>✕</button>
                </div>
            )}

            {/* 2-COLUMN DASHBOARD GRID */}
            <div className="dashboard-grid">
                {/* LEFT COLUMN */}
                <div className="dashboard-col-left">
                    {visibleSections.overview && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>Overview Performance</h2>
                                <Link to="/stats" className="see-all-link">Analytics</Link>
                            </div>

                            <div className="overview-kpi-row">
                                {/* Card 1: DSA Solved */}
                                <div className="kpi-tile purple">
                                    <div>
                                        <div className="kpi-tile-top">
                                            <div className="kpi-icon-badge purple">
                                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                                    <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div className="kpi-label">Total DSA Solved</div>
                                                <div className="kpi-value">{totalDsa}</div>
                                            </div>
                                        </div>
                                        <div className="kpi-trend">
                                            ↑ {streak}d active streak
                                        </div>
                                    </div>

                                    <div className="mini-bars" aria-hidden="true">
                                        {dsaMiniBars.map((height, idx) => (
                                            <div className="mini-bar-col" key={idx}>
                                                <div className="mini-bar-pill purple" style={{ height: `${height}%` }} />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Card 2: Task & Readiness Donut */}
                                <div className="kpi-tile blue">
                                    <div>
                                        <div className="kpi-tile-top">
                                            <div className="kpi-icon-badge coral">
                                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div className="kpi-label">Planner Tasks</div>
                                                <div className="kpi-value">{tasksCompleted}/{tasksTotal}</div>
                                            </div>
                                        </div>
                                        <div className="legend-dots">
                                            <span><i className="legend-dot" style={{ background: "#06b6d4" }} />Done</span>
                                            <span><i className="legend-dot" style={{ background: "#cbd5e1" }} />Pending</span>
                                        </div>
                                    </div>

                                    <div className="mini-donut-wrap">
                                        <svg width="68" height="68" viewBox="0 0 68 68">
                                            <circle cx="34" cy="34" r={donutRadius} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="7" />
                                            <circle
                                                cx="34"
                                                cy="34"
                                                r={donutRadius}
                                                fill="none"
                                                stroke="#06b6d4"
                                                strokeWidth="7"
                                                strokeLinecap="round"
                                                strokeDasharray={donutCirc}
                                                strokeDashoffset={donutOffset}
                                                transform="rotate(-90 34 34)"
                                            />
                                        </svg>
                                        <span className="mini-donut-text">{taskPct}%</span>
                                    </div>
                                </div>

                                {/* Card 3: SQL & Revisions */}
                                <div className="kpi-tile amber">
                                    <div>
                                        <div className="kpi-tile-top">
                                            <div className="kpi-icon-badge amber">
                                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                                                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                                                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div className="kpi-label">SQL &amp; Revisions</div>
                                                <div className="kpi-value">{totalSql + totalRevisions}</div>
                                            </div>
                                        </div>
                                        <div className="kpi-trend">
                                            {totalSql} SQL · {totalRevisions} Revised
                                        </div>
                                    </div>

                                    <div className="mini-bars" aria-hidden="true">
                                        {sqlMiniBars.map((height, idx) => (
                                            <div className="mini-bar-col" key={idx}>
                                                <div className="mini-bar-pill amber" style={{ height: `${height}%` }} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {visibleSections.report && (
                        <section className="saas-card">
                            <div className="card-head">
                                <div>
                                    <h2>Preparation Report</h2>
                                    <p className="card-sub">7-day progress across DSA, SQL, and Revision topics</p>
                                </div>
                                <Link to="/stats" className="see-all-link">Details</Link>
                            </div>

                            <PreparationReportChart trend={trend} />

                            <div className="report-summary-strip">
                                <div className="report-stat-cell">
                                    <span>DSA Breakdown</span>
                                    <div className="report-stat-main">
                                        <strong>{totalDsa}</strong>
                                        <span className="trend-pill purple">{totalEasy}E · {totalMedium}M · {totalHard}H</span>
                                    </div>
                                    <small>Across {progressList.length} logged sessions</small>
                                </div>

                                <div className="report-stat-cell">
                                    <span>SQL &amp; Revision</span>
                                    <div className="report-stat-main">
                                        <strong>{totalSql + totalRevisions}</strong>
                                        <span className="trend-pill up">+{totalRevisions} topics</span>
                                    </div>
                                    <small>{totalSql} SQL queries practiced</small>
                                </div>

                                <div className="report-stat-cell">
                                    <span>Readiness Score</span>
                                    <div className="report-stat-main">
                                        <strong>{readinessScore}%</strong>
                                        <span className="trend-pill up">
                                            {readinessScore >= 80 ? "Ready" : readinessScore >= 40 ? "Growing" : "Starting"}
                                        </span>
                                    </div>
                                    <small>{summary?.bookmarksTotal ?? 0} bookmarks · {summary?.contestsTotal ?? 0} contests</small>
                                </div>
                            </div>
                        </section>
                    )}
                </div>

                {/* RIGHT COLUMN */}
                <div className="dashboard-col-right">
                    {visibleSections.companies && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>Target Companies</h2>
                                <Link to="/companies" className="see-all-link">See All</Link>
                            </div>

                            {loading ? (
                                <p className="card-sub">Loading companies...</p>
                            ) : companies.length === 0 ? (
                                <p className="card-sub">No companies seeded yet.</p>
                            ) : (
                                <div className="company-mini-list">
                                    {companies.slice(0, 7).map((comp, idx) => (
                                        <Link key={comp.id} to={`/company/${comp.id}`} className="company-mini-row">
                                            <div className="company-mini-left">
                                                <div
                                                    className="avatar-circle"
                                                    style={{ background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                                                >
                                                    {comp.companyName?.slice(0, 2).toUpperCase()}
                                                </div>
                                                <div className="company-mini-info">
                                                    <strong>{comp.companyName}</strong>
                                                    <span>{comp.batch || comp.category || "Placement Drive"}</span>
                                                </div>
                                            </div>
                                            <div className="company-mini-right">
                                                <span>{comp.ctc ? comp.ctc.split(";")[0].slice(0, 14) : "View"}</span>
                                                <span style={{ color: "var(--muted)" }}>›</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {visibleSections.activities && (
                        <section className="saas-card">
                            <div className="card-head">
                                <div>
                                    <h2>Recent Activities</h2>
                                    <p className="card-sub">{filteredActivities.length} tracked updates</p>
                                </div>
                                <Link to="/planner" className="see-all-link">See All</Link>
                            </div>

                            <div className="segmented-tabs">
                                <button
                                    type="button"
                                    className={`segmented-tab ${activityTab === "ALL" ? "active" : ""}`}
                                    onClick={() => setActivityTab("ALL")}
                                >
                                    All
                                </button>
                                <button
                                    type="button"
                                    className={`segmented-tab ${activityTab === "DSA_SQL" ? "active" : ""}`}
                                    onClick={() => setActivityTab("DSA_SQL")}
                                >
                                    DSA &amp; SQL
                                </button>
                                <button
                                    type="button"
                                    className={`segmented-tab ${activityTab === "TASKS_CONTESTS" ? "active" : ""}`}
                                    onClick={() => setActivityTab("TASKS_CONTESTS")}
                                >
                                    Tasks &amp; Contests
                                </button>
                            </div>

                            {filteredActivities.length === 0 ? (
                                <div className="empty-state" style={{ padding: "24px 10px" }}>
                                    No activity yet. Click <strong>+ Add New</strong> to log your first session!
                                </div>
                            ) : (
                                <div className="activity-list">
                                    {filteredActivities.slice(0, 5).map((act) => (
                                        <div className="activity-row" key={act.id}>
                                            <div className="activity-left">
                                                <div className={`activity-badge ${act.type}`}>
                                                    {act.type === "DSA" ? "</>" : act.type === "SQL" ? "DB" : act.type === "REVISION" ? "R" : act.type === "CONTEST" ? "★" : "✓"}
                                                </div>
                                                <div className="activity-text">
                                                    <strong>{act.title}</strong>
                                                    <span>{act.subtitle}</span>
                                                </div>
                                            </div>
                                            <span className="activity-date">{act.date}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}
                </div>
            </div>

            {/* BOTTOM FULL-WIDTH PREPARATION LOG TABLE */}
            {visibleSections.logs && (
                <section className="saas-card" style={{ marginTop: "20px" }}>
                    <div className="table-toolbar">
                        <div>
                            <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>Preparation Log</h2>
                            <p className="card-sub">Manage your DSA sessions, SQL queries, and revised topics</p>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            <label className="search-input-box">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    placeholder="Search logs..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </label>

                            <div className="filter-pills">
                                {[
                                    { key: "ALL", label: "All" },
                                    { key: "DSA", label: "DSA" },
                                    { key: "SQL", label: "SQL" },
                                    { key: "REVISION", label: "Revisions" },
                                ].map((f) => (
                                    <button
                                        key={f.key}
                                        type="button"
                                        className={`filter-pill ${logFilter === f.key ? "active" : ""}`}
                                        onClick={() => setLogFilter(f.key)}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {unifiedLogs.length === 0 ? (
                        <div className="empty-state">
                            No matching preparation logs yet. Use <strong>+ Add New</strong> above to record DSA, SQL, or Revision progress.
                        </div>
                    ) : (
                        <div className="table-scroll">
                            <table className="saas-table">
                                <thead>
                                    <tr>
                                        <th>Topic / Session</th>
                                        <th>Logged Date</th>
                                        <th>Category</th>
                                        <th>Count</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {unifiedLogs.slice(0, 12).map((row) => (
                                        <tr key={row.uid}>
                                            <td style={{ fontWeight: 700, color: "var(--ink)" }}>{row.title}</td>
                                            <td>{row.date}</td>
                                            <td>
                                                <span className={`status-badge ${row.category === "DSA" ? "purple" : row.category === "SQL" ? "blue" : "amber"}`}>
                                                    {row.category}
                                                </span>
                                            </td>
                                            <td>{row.count} {row.unit}</td>
                                            <td>
                                                <span className="status-badge green">{row.status}</span>
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", gap: "8px" }}>
                                                    {row.category === "DSA" && (
                                                        <button
                                                            type="button"
                                                            className="btn-edit-soft"
                                                            onClick={() => handleEditDsa(row.raw)}
                                                        >
                                                            Edit
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        className="btn-danger-soft"
                                                        onClick={() => handleDeleteLog(row)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {/* QUICK ADD / EDIT MODAL */}
            {modalOpen && (
                <div className="modal-overlay" onClick={() => setModalOpen(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editDsaId ? "Edit DSA Progress" : "Add New Entry"}</h2>
                            <button type="button" className="icon-btn-subtle" onClick={() => setModalOpen(false)}>✕</button>
                        </div>

                        {!editDsaId && (
                            <div className="modal-tabs">
                                {["DSA", "SQL", "REVISION", "TASK"].map((tab) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        className={`segmented-tab ${modalTab === tab ? "active" : ""}`}
                                        onClick={() => setModalTab(tab)}
                                    >
                                        {tab === "REVISION" ? "Revision" : tab === "TASK" ? "Task" : tab}
                                    </button>
                                ))}
                            </div>
                        )}

                        <form className="modal-form" onSubmit={handleModalSubmit}>
                            {modalTab === "DSA" && (
                                <>
                                    <div className="field-group">
                                        <label>Easy Questions</label>
                                        <input className="saas-input" type="number" min="0" value={easy} onChange={(e) => setEasy(e.target.value)} />
                                    </div>
                                    <div className="field-group">
                                        <label>Medium Questions</label>
                                        <input className="saas-input" type="number" min="0" value={medium} onChange={(e) => setMedium(e.target.value)} />
                                    </div>
                                    <div className="field-group">
                                        <label>Hard Questions</label>
                                        <input className="saas-input" type="number" min="0" value={hard} onChange={(e) => setHard(e.target.value)} />
                                    </div>
                                </>
                            )}

                            {modalTab === "SQL" && (
                                <>
                                    <div className="field-group">
                                        <label>SQL Topic</label>
                                        <input
                                            className="saas-input"
                                            type="text"
                                            placeholder="e.g., Window Functions, Joins"
                                            value={sqlTopic}
                                            onChange={(e) => setSqlTopic(e.target.value)}
                                        />
                                    </div>
                                    <div className="field-group">
                                        <label>Queries Solved</label>
                                        <input
                                            className="saas-input"
                                            type="number"
                                            min="1"
                                            value={sqlCount}
                                            onChange={(e) => setSqlCount(e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            {modalTab === "REVISION" && (
                                <>
                                    <div className="field-group">
                                        <label>Subject</label>
                                        <input
                                            className="saas-input"
                                            type="text"
                                            placeholder="e.g., DBMS, OS, OOPs"
                                            value={revSubject}
                                            onChange={(e) => setRevSubject(e.target.value)}
                                        />
                                    </div>
                                    <div className="field-group">
                                        <label>Topic</label>
                                        <input
                                            className="saas-input"
                                            type="text"
                                            placeholder="e.g., Normalization, Deadlocks"
                                            value={revTopic}
                                            onChange={(e) => setRevTopic(e.target.value)}
                                        />
                                    </div>
                                </>
                            )}

                            {modalTab === "TASK" && (
                                <div className="field-group">
                                    <label>Task Description</label>
                                    <input
                                        className="saas-input"
                                        type="text"
                                        placeholder="e.g., Solve 3 Dynamic Programming problems"
                                        value={taskText}
                                        onChange={(e) => setTaskText(e.target.value)}
                                    />
                                </div>
                            )}

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px" }}>
                                <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={saving}>
                                    {saving ? "Saving..." : editDsaId ? "Update DSA" : "Save Entry"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
