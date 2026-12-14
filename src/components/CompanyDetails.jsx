import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { companyData } from "../data/companyData";
import api, { getApiErrorMessage } from "../services/api";

function CompanyDetails() {
    const { id } = useParams();

    const [company, setCompany] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        api.get(`/api/company-preparation/companies/${id}`)
            .then(({ data }) => {
                if (!active) return;
                const recruitment = data.recruitment || {};
                setError("");
                setCompany({
                    ...data.company,
                    isOfflineFallback: false,
                    roleDetails: data.roles || [],
                    hiringProcess: data.hiringProcess || [],
                    registrationLinks: data.registrationLinks || [],
                    subjects: (data.subjects || []).map((item) => item.subject),
                    topics: (data.topics || []).map((item) => item.topic),
                    questions: (data.questions || []).map((item) => item.question),
                    roadmap: data.roadmap || null,
                    roadmapSteps: data.roadmapSteps || [],
                    recruitment,
                });
            })
            .catch((err) => {
                if (!active) return;
                const fallback = companyData.find((item) => item.id === Number(id));
                if (fallback) {
                    setCompany({ ...fallback, isOfflineFallback: true });
                } else {
                    setError(getApiErrorMessage(err, "Company details not found."));
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, [id]);

    if (loading) {
        return (
            <div className="page-shell">
                <div className="saas-card empty-state">Loading company preparation details...</div>
            </div>
        );
    }

    if (error || !company) {
        return (
            <div className="page-shell">
                <div className="alert-banner error">{error || "Company not found."}</div>
                <Link to="/companies" className="btn-outline">← Back to Companies</Link>
            </div>
        );
    }

    if (company.isOfflineFallback) {
        return (
            <div className="page-shell">
                <header className="topbar">
                    <div className="topbar-title">
                        <h1>{company.companyName}</h1>
                        <p>{company.industry} · {company.headquarters}</p>
                    </div>
                    <Link to="/companies" className="btn-outline">← Back</Link>
                </header>
                <div className="saas-card" style={{ marginBottom: "18px" }}>
                    <p>{company.about}</p>
                </div>
                <div className="cards-grid-3">
                    <div className="saas-card">
                        <h3>Roles Offered</h3>
                        <ul>{company.roles.map((r) => <li key={r}>{r}</li>)}</ul>
                    </div>
                    <div className="saas-card">
                        <h3>Interview Topics</h3>
                        <ul>{company.interviewTopics.map((t) => <li key={t}>{t}</li>)}</ul>
                    </div>
                    <div className="saas-card">
                        <h3>Hiring Process</h3>
                        <ol>{company.hiringProcess.map((s) => <li key={s}>{s}</li>)}</ol>
                    </div>
                </div>
            </div>
        );
    }

    const r = company.recruitment || {};

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>{company.companyName}</h1>
                    <p>{company.category || "Placement Preparation"} {company.batch ? `· ${company.batch}` : ""} {company.location ? `· ${company.location}` : ""}</p>
                </div>
                <div className="topbar-actions">
                    <Link to="/companies" className="btn-outline">← All Companies</Link>
                    {company.registrationLink && (
                        <a href={company.registrationLink} target="_blank" rel="noreferrer" className="btn-primary">
                            Apply / Register ↗
                        </a>
                    )}
                </div>
            </header>

            <div className="cards-grid-4" style={{ marginBottom: "20px" }}>
                <div className="saas-card">
                    <span className="kpi-label">Package / CTC</span>
                    <div style={{ fontWeight: 700, marginTop: "6px", fontSize: "14px" }}>{r.ctc || company.ctc || "Not specified"}</div>
                </div>
                <div className="saas-card">
                    <span className="kpi-label">Stipend</span>
                    <div style={{ fontWeight: 700, marginTop: "6px", fontSize: "14px" }}>{r.stipend || company.stipend || "Not specified"}</div>
                </div>
                <div className="saas-card">
                    <span className="kpi-label">Internship / Duration</span>
                    <div style={{ fontWeight: 700, marginTop: "6px", fontSize: "14px" }}>{r.internship || company.internship || "Not specified"}</div>
                </div>
                <div className="saas-card">
                    <span className="kpi-label">Registration Deadline</span>
                    <div style={{ fontWeight: 700, marginTop: "6px", fontSize: "14px" }}>{company.registrationDeadline || "Check portal"}</div>
                </div>
            </div>

            <div className="dashboard-grid">
                <div className="dashboard-col-left">
                    <section className="saas-card">
                        <div className="card-head">
                            <h2>Recruitment &amp; Eligibility Details</h2>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px" }}>
                            {r.eligibility && <div><strong>Eligibility:</strong> {r.eligibility}</div>}
                            {r.roles && <div><strong>Roles:</strong> {r.roles}</div>}
                            {r.degree && <div><strong>Degrees:</strong> {r.degree}</div>}
                            {r.fixedCompensation && <div><strong>Fixed Compensation:</strong> {r.fixedCompensation}</div>}
                            {r.variableCompensation && <div><strong>Variable:</strong> {r.variableCompensation}</div>}
                            {r.bonus && <div><strong>Bonus:</strong> {r.bonus}</div>}
                            {r.serviceAgreement && <div><strong>Service Agreement:</strong> {r.serviceAgreement}</div>}
                            {r.trainingPeriod && <div><strong>Training / Internship Period:</strong> {r.trainingPeriod}</div>}
                            {r.joining && <div><strong>Joining:</strong> {r.joining}</div>}
                            {r.workMode && <div><strong>Work Mode:</strong> {r.workMode}</div>}
                            {r.educationGap && <div><strong>Education Gap Policy:</strong> {r.educationGap}</div>}
                            {r.onboardingLocations && <div><strong>Locations:</strong> {r.onboardingLocations}</div>}
                            {r.notes && (
                                <div className="alert-banner success" style={{ marginBottom: 0, marginTop: "6px", whiteSpace: "pre-line" }}>
                                    <span><strong>Important Guidelines &amp; Notes:</strong> {r.notes}</span>
                                </div>
                            )}
                        </div>
                    </section>

                    {company.roleDetails?.length > 0 && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>Roles &amp; Expectations</h2>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                {company.roleDetails.map((role) => (
                                    <div key={role.id} style={{ padding: "14px", border: "1px solid var(--border)", borderRadius: "12px" }}>
                                        <h3 style={{ margin: "0 0 6px", fontSize: "15px" }}>{role.name}</h3>
                                        {role.eligiblePrograms && <p className="card-sub"><strong>Programs:</strong> {role.eligiblePrograms}</p>}
                                        {role.eligibleBranches && <p className="card-sub"><strong>Branches:</strong> {role.eligibleBranches}</p>}
                                        {role.expectations && <p className="card-sub" style={{ marginTop: "6px" }}><strong>Expectations:</strong> {role.expectations}</p>}
                                        {role.responsibilities && <p className="card-sub" style={{ marginTop: "6px" }}><strong>Responsibilities:</strong> {role.responsibilities}</p>}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {company.questions?.length > 0 && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>Sample Preparation Questions ({company.questions.length})</h2>
                            </div>
                            <ul style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px" }}>
                                {company.questions.slice(0, 18).map((q) => (
                                    <li key={q.id}>{q.questionText}</li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>

                <div className="dashboard-col-right">
                    {company.hiringProcess?.length > 0 && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>Hiring Process</h2>
                            </div>
                            <ol style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px" }}>
                                {company.hiringProcess.map((step) => (
                                    <li key={step.id} style={{ fontWeight: 600 }}>{step.name}</li>
                                ))}
                            </ol>
                        </section>
                    )}

                    {company.subjects?.length > 0 && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>Focus Subjects</h2>
                            </div>
                            <div className="filter-pills">
                                {company.subjects.map((subj) => (
                                    <span key={subj.id} className="status-badge purple">{subj.name}</span>
                                ))}
                            </div>
                        </section>
                    )}

                    {company.registrationLinks?.length > 0 && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>Registration Links</h2>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                {company.registrationLinks.map((lnk) => (
                                    <a
                                        key={lnk.id}
                                        href={lnk.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "10px", display: "block" }}
                                    >
                                        <strong style={{ fontSize: "13px", color: "var(--primary)" }}>{lnk.label} ↗</strong>
                                        {lnk.deadline && <div className="card-sub">Deadline: {lnk.deadline}</div>}
                                        {lnk.instructions && <div className="card-sub">{lnk.instructions}</div>}
                                    </a>
                                ))}
                            </div>
                        </section>
                    )}

                    {company.roadmap && (
                        <section className="saas-card">
                            <div className="card-head">
                                <h2>{company.roadmap.title}</h2>
                                <Link to="/roadmap" className="see-all-link">Open</Link>
                            </div>
                            <p className="card-sub" style={{ marginBottom: "10px" }}>{company.roadmap.description}</p>
                            <ol style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px" }}>
                                {company.roadmapSteps.map((s) => (
                                    <li key={s.id}><strong>{s.phase}:</strong> {s.activity}</li>
                                ))}
                            </ol>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CompanyDetails;
