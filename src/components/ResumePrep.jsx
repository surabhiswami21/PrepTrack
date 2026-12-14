import { useState } from "react";

const CHECKLIST = [
    "Keep resume strictly 1 page with clean, ATS-friendly single-column layout",
    "Quantify impact in every project bullet (e.g., latency reduced by 35%, 20+ REST APIs)",
    "Include live deployment URL & GitHub repository links for top 2–3 projects",
    "List core skills grouped clearly (Languages, Frameworks, Databases, Tools)",
    "Verify consistent dates, zero typos, and active-voice action verbs",
];

const MISTAKES = [
    "Writing vague responsibilities ('Worked on backend') instead of measurable results",
    "Adding skills or projects you cannot explain deeply during technical grilling",
    "Using heavy graphics, tables, or progress bars that break ATS parsers",
    "Listing irrelevant hobbies, full home address, or outdated school achievements",
];

const BULLET_EXAMPLES = [
    {
        weak: "Built a React and Spring Boot app for placement prep.",
        strong: "Engineered PrepTrack using React 19 and Spring Boot 4 with JWT auth, 15+ REST endpoints, and MySQL analytics tracking."
    },
    {
        weak: "Worked on database queries to make the app faster.",
        strong: "Optimized SQL join queries and added composite indexes, cutting API response latency by 40%."
    }
];

function ResumePrep() {
    const [checked, setChecked] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("preptrack_resume_checks") || "{}");
        } catch {
            return {};
        }
    });

    const toggle = (item) => {
        setChecked((prev) => {
            const next = { ...prev, [item]: !prev[item] };
            localStorage.setItem("preptrack_resume_checks", JSON.stringify(next));
            return next;
        });
    };

    const doneCount = CHECKLIST.filter((c) => checked[c]).length;

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Resume Prep</h1>
                    <p>Verify ATS readiness ({doneCount}/{CHECKLIST.length} checked) and polish project impact bullets.</p>
                </div>
            </header>

            <div className="cards-grid-3">
                <section className="saas-card">
                    <div className="card-head">
                        <h2>ATS Resume Checklist</h2>
                        <span className="status-badge green">{doneCount}/{CHECKLIST.length} Done</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        {CHECKLIST.map((item) => (
                            <label
                                key={item}
                                style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "10px",
                                    padding: "10px 12px",
                                    borderRadius: "10px",
                                    border: "1px solid var(--border)",
                                    background: checked[item] ? "var(--tint-green)" : "var(--bg-soft)",
                                    cursor: "pointer",
                                    fontSize: "13px",
                                    lineHeight: 1.45,
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={Boolean(checked[item])}
                                    onChange={() => toggle(item)}
                                    style={{ accentColor: "var(--primary)", marginTop: "3px" }}
                                />
                                <span>{item}</span>
                            </label>
                        ))}
                    </div>
                </section>

                <section className="saas-card">
                    <div className="card-head">
                        <h2>Mistakes to Avoid</h2>
                        <span className="status-badge rose">Red Flags</span>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px", lineHeight: 1.5, color: "var(--ink-secondary)" }}>
                        {MISTAKES.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                </section>

                <section className="saas-card">
                    <div className="card-head">
                        <h2>Impact Bullet Upgrades</h2>
                        <span className="status-badge purple">XYZ Formula</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {BULLET_EXAMPLES.map((ex, i) => (
                            <div key={i} style={{ padding: "12px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-soft)", fontSize: "12.5px" }}>
                                <div style={{ color: "var(--danger)", marginBottom: "6px" }}><strong>Weak:</strong> {ex.weak}</div>
                                <div style={{ color: "var(--success)" }}><strong>Strong:</strong> {ex.strong}</div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default ResumePrep;
