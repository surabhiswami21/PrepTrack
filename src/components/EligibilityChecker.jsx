import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";

function EligibilityChecker() {
    const [companies, setCompanies] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/api/company-preparation/companies")
            .then(({ data }) =>
                Promise.all(
                    (data || []).map((company) =>
                        api.get(`/api/company-preparation/companies/${company.id}`).then(({ data: detail }) => ({
                            ...detail.company,
                            recruitment: detail.recruitment,
                        }))
                    )
                )
            )
            .then(setCompanies)
            .catch((err) => setError(getApiErrorMessage(err, "Unable to load eligibility data.")))
            .finally(() => setLoading(false));
    }, []);

    const filteredCompanies = companies.filter((company) =>
        `${company.companyName} ${company.batch || ""} ${company.category || ""} ${company.recruitment?.eligibility || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Eligibility Checker</h1>
                    <p>Check academic percentages, batch criteria, backlog policies, and bond details.</p>
                </div>
                <label className="search-input-box">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        placeholder="Search company, batch, or criteria..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </label>
            </header>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}
            {loading && <p className="card-sub">Loading eligibility criteria...</p>}
            {!loading && !error && filteredCompanies.length === 0 && (
                <div className="saas-card empty-state">No eligibility data matches your search.</div>
            )}

            <div className="cards-grid-3">
                {filteredCompanies.map((company) => {
                    const recruitment = company.recruitment || {};
                    return (
                        <div key={company.id} className="module-card">
                            <div>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                                    <h2>{company.companyName}</h2>
                                    <span className="status-badge purple">{company.batch || "Open"}</span>
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "var(--ink-secondary)" }}>
                                    <div><strong>Eligibility:</strong> {recruitment.eligibility || "Not specified"}</div>
                                    <div><strong>Roles:</strong> {recruitment.roles || "Not specified"}</div>
                                    <div><strong>Location:</strong> {recruitment.location || company.location || "Not specified"}</div>
                                    {recruitment.educationGap && <div><strong>Gap Policy:</strong> {recruitment.educationGap}</div>}
                                    {recruitment.serviceAgreement && <div><strong>Bond:</strong> {recruitment.serviceAgreement}</div>}
                                </div>
                            </div>
                            <div style={{ paddingTop: "10px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "flex-end" }}>
                                <Link className="btn-edit-soft" to={`/company/${company.id}`}>Full Details →</Link>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default EligibilityChecker;
