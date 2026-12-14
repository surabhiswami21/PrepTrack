import { useEffect, useState } from "react";
import api, { getApiErrorMessage } from "../services/api";

function InterviewHub() {
    const [companies, setCompanies] = useState([]);
    const [companyId, setCompanyId] = useState("");
    const [questions, setQuestions] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [search, setSearch] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [loading, setLoading] = useState(true);
    const [companiesLoading, setCompaniesLoading] = useState(true);
    const [error, setError] = useState("");
    const [openAnswers, setOpenAnswers] = useState({});

    useEffect(() => {
        Promise.all([
            api.get("/api/company-preparation/companies"),
            api.get("/api/bookmarks/all"),
        ])
            .then(([compRes, bmRes]) => {
                const comps = compRes.data || [];
                setCompanies(comps);
                if (comps.length > 0) setCompanyId(String(comps[0].id));
                setBookmarks(bmRes.data || []);
            })
            .catch((err) => setError(getApiErrorMessage(err, "Unable to load companies.")))
            .finally(() => setCompaniesLoading(false));
    }, []);

    useEffect(() => {
        if (!companyId) {
            const t = setTimeout(() => setLoading(false), 0);
            return () => clearTimeout(t);
        }
        const timer = setTimeout(() => {
            setLoading(true);
            setError("");
            const params = new URLSearchParams({ companyId, section: "TECHNICAL_INTERVIEW" });
            if (search.trim()) params.set("search", search.trim());
            if (difficulty) params.set("difficulty", difficulty);
            api.get(`/api/company-preparation/questions?${params}`)
                .then(({ data }) => setQuestions(data || []))
                .catch((err) => setError(getApiErrorMessage(err, "Unable to load technical interview questions.")))
                .finally(() => setLoading(false));
        }, 200);
        return () => clearTimeout(timer);
    }, [companyId, search, difficulty]);

    const findBookmark = (questionText) =>
        bookmarks.find((b) => b.question?.toLowerCase() === questionText.trim().toLowerCase());

    const toggleBookmark = async (questionText) => {
        try {
            const existing = findBookmark(questionText);
            if (existing) {
                await api.delete(`/api/bookmarks/delete/${existing.id}`);
                setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
            } else {
                const { data } = await api.post("/api/bookmarks/save", { question: questionText });
                setBookmarks((prev) => [...prev, data]);
            }
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to update bookmark."));
        }
    };

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Interview Hub</h1>
                    <p>Prepare company-wise technical interview concepts across CS fundamentals.</p>
                </div>
            </header>

            <section className="saas-card" style={{ marginBottom: "20px" }}>
                <div className="form-grid">
                    <select className="saas-select" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
                        <option value="">Select company</option>
                        {companies.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
                    </select>
                    <input
                        className="saas-input"
                        style={{ flex: 1, minWidth: "220px" }}
                        placeholder="Search subject, topic, or question..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <select className="saas-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                        <option value="">All difficulties</option>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                </div>
            </section>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}
            {(companiesLoading || loading) && <p className="card-sub">Loading technical interview questions...</p>}

            {!companiesLoading && !loading && !error && questions.length === 0 && (
                <div className="saas-card empty-state">No technical interview questions found.</div>
            )}

            <div className="cards-grid-3">
                {questions.map((item) => {
                    const text = item.question.questionText;
                    const saved = Boolean(findBookmark(text));
                    const diff = item.question.difficulty || "Medium";
                    return (
                        <div key={item.id} className="module-card">
                            <div>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", gap: "8px" }}>
                                    <span className="status-badge blue">{item.question.topic?.subject?.name}</span>
                                    <span className={`status-badge ${diff === "Easy" ? "green" : diff === "Hard" ? "rose" : "amber"}`}>
                                        {diff}
                                    </span>
                                </div>
                                <h3>{item.question.topic?.name}</h3>
                                <p style={{ marginTop: "8px", color: "var(--ink-secondary)" }}>{text}</p>
                                {item.question.answer && openAnswers[item.id] && (
                                    <div style={{ marginTop: "10px", padding: "10px 12px", borderRadius: "10px", background: "var(--bg-soft)", border: "1px solid var(--border)", fontSize: "12.5px", color: "var(--ink)" }}>
                                        <strong>Answer:</strong> {item.question.answer}
                                    </div>
                                )}
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "10px", borderTop: "1px solid var(--border)", gap: "8px" }}>
                                {item.question.answer ? (
                                    <button
                                        type="button"
                                        className="btn-edit-soft"
                                        onClick={() => setOpenAnswers((p) => ({ ...p, [item.id]: !p[item.id] }))}
                                    >
                                        {openAnswers[item.id] ? "Hide Answer" : "View Answer"}
                                    </button>
                                ) : (
                                    <span style={{ fontSize: "11.5px", color: "var(--muted)" }}>{item.sourceType}</span>
                                )}
                                <button
                                    type="button"
                                    className={`bookmark-btn ${saved ? "saved" : ""}`}
                                    onClick={() => toggleBookmark(text)}
                                >
                                    {saved ? "★ Bookmarked" : "☆ Bookmark"}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default InterviewHub;
