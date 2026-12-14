import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { companyData } from "../data/companyData";
import api, { getApiErrorMessage } from "../services/api";

const BADGE_COLORS = ["#725df7", "#f97352", "#0ea5e9", "#10b981", "#f59e0b", "#6366f1"];

function CompanyExplorer() {
    const [companies, setCompanies] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [usingFallback, setUsingFallback] = useState(false);

    useEffect(() => {
        api.get("/api/company-preparation/companies")
            .then((response) => {
                setCompanies(response.data || []);
                setUsingFallback(false);
            })
            .catch((err) => {
                console.warn(getApiErrorMessage(err));
                setCompanies(companyData);
                setUsingFallback(true);
            })
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        if (!search.trim()) return companies;
        const q = search.toLowerCase();
        return companies.filter((c) =>
            `${c.companyName} ${c.category || c.industry || ""} ${c.batch || ""} ${c.location || ""}`
                .toLowerCase()
                .includes(q)
        );
    }, [companies, search]);

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Company Explorer</h1>
                    <p>Compare hiring patterns, compensation, eligibility, and preparation paths.</p>
                </div>
                <label className="search-input-box">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search companies or batches..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </label>
            </header>

            {usingFallback && (
                <div className="alert-banner error">
                    <span>Showing offline company guide (backend unavailable).</span>
                </div>
            )}

            {loading ? (
                <p className="card-sub">Loading companies...</p>
            ) : filtered.length === 0 ? (
                <div className="saas-card empty-state">No companies match your search.</div>
            ) : (
                <div className="cards-grid-3">
                    {filtered.map((company, idx) => (
                        <div key={company.id} className="module-card">
                            <div>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                                    <div
                                        className="avatar-circle"
                                        style={{ background: BADGE_COLORS[idx % BADGE_COLORS.length], width: "42px", height: "42px" }}
                                    >
                                        {company.companyName?.slice(0, 2).toUpperCase()}
                                    </div>
                                    <span className="status-badge purple">{company.batch || "Placement"}</span>
                                </div>
                                <h2>{company.companyName}</h2>
                                <p style={{ marginTop: "6px" }}>{company.category || company.industry || "Software & Technical"}</p>
                                {(company.ctc || company.location) && (
                                    <div style={{ marginTop: "10px", fontSize: "12px", color: "var(--ink-secondary)", fontWeight: 600 }}>
                                        {company.ctc && <div>CTC: {company.ctc}</div>}
                                        {company.location && <div>Location: {company.location}</div>}
                                    </div>
                                )}
                            </div>

                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "10px", borderTop: "1px solid var(--border)" }}>
                                <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                                    {company.stipend || "Full guide"}
                                </span>
                                <Link className="btn-primary btn-sm" to={`/company/${company.id}`}>
                                    View Details →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default CompanyExplorer;
