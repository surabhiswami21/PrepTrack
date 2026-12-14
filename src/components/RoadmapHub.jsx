import { useEffect, useState } from "react";
import api, { getApiErrorMessage } from "../services/api";

function RoadmapHub() {
    const [companies, setCompanies] = useState([]);
    const [companyId, setCompanyId] = useState("");
    const [roadmap, setRoadmap] = useState(null);
    const [steps, setSteps] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/api/company-preparation/companies")
            .then(({ data }) => {
                const comps = data || [];
                setCompanies(comps);
                if (comps.length > 0) setCompanyId(String(comps[0].id));
                else setLoading(false);
            })
            .catch((err) => {
                setError(getApiErrorMessage(err, "Unable to load companies."));
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        if (!companyId) return;
        const timer = setTimeout(() => {
            setLoading(true);
            setError("");
            api.get(`/api/company-preparation/companies/${companyId}`)
                .then(({ data }) => {
                    setRoadmap(data.roadmap || null);
                    setSteps(data.roadmapSteps || []);
                })
                .catch((err) => setError(getApiErrorMessage(err, "Unable to load this roadmap.")))
                .finally(() => setLoading(false));
        }, 0);
        return () => clearTimeout(timer);
    }, [companyId]);

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Company Roadmaps</h1>
                    <p>Step-by-step preparation tracks tailored to each company&apos;s hiring process.</p>
                </div>
                <select className="saas-select" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
                    <option value="">Select company</option>
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
                </select>
            </header>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}
            {loading && <p className="card-sub">Loading roadmap...</p>}

            {!loading && !error && companyId && !roadmap && (
                <div className="saas-card empty-state">No roadmap available for this company yet.</div>
            )}

            {!loading && roadmap && (
                <section className="saas-card">
                    <div className="card-head">
                        <div>
                            <h2>{roadmap.title}</h2>
                            <p className="card-sub">{roadmap.description}</p>
                        </div>
                        <span className="status-badge purple">{steps.length} Steps</span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {steps.map((step, index) => (
                            <div
                                key={step.id}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "14px",
                                    padding: "14px 16px",
                                    borderRadius: "12px",
                                    border: "1px solid var(--border)",
                                    background: "var(--bg-soft)",
                                    flexWrap: "wrap",
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                    <div className="avatar-circle" style={{ background: "var(--primary)", width: "32px", height: "32px", fontSize: "12px" }}>
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--ink)" }}>
                                            {step.phase} · {step.subject} ({step.topic})
                                        </div>
                                        <div className="card-sub">{step.activity}</div>
                                    </div>
                                </div>
                                <span className={`status-badge ${step.difficulty === "Easy" ? "green" : step.difficulty === "Hard" ? "rose" : "amber"}`}>
                                    {step.difficulty || "Medium"}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

export default RoadmapHub;
