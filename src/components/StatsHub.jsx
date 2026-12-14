import { useEffect, useState } from "react";
import api, { getApiErrorMessage } from "../services/api";
import DsaChart, { PreparationReportChart } from "./DsaChart";

function StatsHub() {
    const [stats, setStats] = useState(null);
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchStats = () => {
        setLoading(true);
        setError("");
        Promise.all([api.get("/api/statistics"), api.get("/api/dashboard/summary")])
            .then(([statsRes, summaryRes]) => {
                setStats(statsRes.data);
                setSummary(summaryRes.data);
            })
            .catch((err) => setError(getApiErrorMessage(err, "Unable to load statistics.")))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        void Promise.resolve().then(fetchStats);
    }, []);

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Analytics &amp; Statistics</h1>
                    <p>Detailed overview of your DSA, SQL, Revisions, Planner, and Question Bank.</p>
                </div>
                <div className="topbar-actions">
                    <button type="button" className="btn-outline" onClick={fetchStats}>
                        Refresh
                    </button>
                </div>
            </header>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}
            {loading && <p className="card-sub">Loading statistics...</p>}

            {!loading && stats && (
                <>
                    <div className="cards-grid-4" style={{ marginBottom: "20px" }}>
                        <div className="saas-card">
                            <span className="kpi-label">DSA Solved</span>
                            <div className="kpi-value" style={{ marginTop: "6px" }}>{stats.dsaSolved}</div>
                            <span className="kpi-trend">{summary?.streak ?? 0} day active streak</span>
                        </div>

                        <div className="saas-card">
                            <span className="kpi-label">SQL Queries</span>
                            <div className="kpi-value" style={{ marginTop: "6px" }}>{stats.sqlQueries}</div>
                            <span className="kpi-trend muted">Logged SQL practice</span>
                        </div>

                        <div className="saas-card">
                            <span className="kpi-label">Topics Revised</span>
                            <div className="kpi-value" style={{ marginTop: "6px" }}>{stats.revisions}</div>
                            <span className="kpi-trend muted">{summary?.bookmarksTotal ?? 0} saved bookmarks</span>
                        </div>

                        <div className="saas-card">
                            <span className="kpi-label">Planner Tasks</span>
                            <div className="kpi-value" style={{ marginTop: "6px" }}>
                                {stats.plannerCompleted}/{stats.plannerTotal}
                            </div>
                            <span className="kpi-trend">Readiness: {summary?.readinessScore ?? 0}%</span>
                        </div>
                    </div>

                    <div className="dashboard-grid">
                        <section className="saas-card">
                            <div className="card-head">
                                <div>
                                    <h2>7-Day Preparation Activity</h2>
                                    <p className="card-sub">Combined daily DSA, SQL, and Revision completions</p>
                                </div>
                            </div>
                            <PreparationReportChart trend={summary?.trend || []} />
                        </section>

                        <section className="saas-card">
                            <div className="card-head">
                                <div>
                                    <h2>DSA Difficulty Split</h2>
                                    <p className="card-sub">Easy, Medium, and Hard distribution</p>
                                </div>
                            </div>
                            <DsaChart
                                easy={summary?.easy || 0}
                                medium={summary?.medium || 0}
                                hard={summary?.hard || 0}
                            />
                        </section>
                    </div>

                    <section className="saas-card" style={{ marginTop: "20px" }}>
                        <div className="card-head">
                            <h2>Question Bank Coverage</h2>
                        </div>
                        <div className="cards-grid-3">
                            <div className="kpi-tile purple" style={{ minHeight: "105px" }}>
                                <span className="kpi-label">Coding Questions</span>
                                <div className="kpi-value">{stats.codingQuestions}</div>
                            </div>
                            <div className="kpi-tile blue" style={{ minHeight: "105px" }}>
                                <span className="kpi-label">Technical Interview Questions</span>
                                <div className="kpi-value">{stats.technicalQuestions}</div>
                            </div>
                            <div className="kpi-tile amber" style={{ minHeight: "105px" }}>
                                <span className="kpi-label">HR Questions</span>
                                <div className="kpi-value">{stats.hrQuestions}</div>
                            </div>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

export default StatsHub;
