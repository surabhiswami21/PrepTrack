import { useEffect, useState } from "react";
import api, { getApiErrorMessage } from "../services/api";

function HrHub() {
    const [questions, setQuestions] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [openAnswers, setOpenAnswers] = useState({});

    useEffect(() => {
        api.get("/api/bookmarks/all")
            .then(({ data }) => setBookmarks(data || []))
            .catch(() => {});
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(true);
            setError("");
            const params = new URLSearchParams({ section: "HR" });
            if (search.trim()) params.set("search", search.trim());
            api.get(`/api/company-preparation/questions?${params}`)
                .then(({ data }) => {
                    const unique = Array.from(new Map((data || []).map((item) => [item.question.id, item])).values());
                    setQuestions(unique);
                })
                .catch((err) => setError(getApiErrorMessage(err, "Unable to load HR questions.")))
                .finally(() => setLoading(false));
        }, 200);
        return () => clearTimeout(timer);
    }, [search]);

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
                    <h1>HR Interview Hub</h1>
                    <p>Prepare structured answers for behavioral, situational, and culture-fit rounds.</p>
                </div>
                <label className="search-input-box">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        placeholder="Search HR questions..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </label>
            </header>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}
            {loading && <p className="card-sub">Loading HR questions...</p>}

            {!loading && !error && questions.length === 0 && (
                <div className="saas-card empty-state">No HR questions found.</div>
            )}

            <div className="cards-grid-3">
                {questions.map((item) => {
                    const text = item.question.questionText;
                    const saved = Boolean(findBookmark(text));
                    return (
                        <div key={item.question.id} className="module-card">
                            <div>
                                <span className="status-badge purple" style={{ marginBottom: "10px" }}>
                                    {item.question.topic?.name || "HR"}
                                </span>
                                <h3 style={{ marginTop: "6px" }}>{text}</h3>
                                {item.question.answer && openAnswers[item.question.id] && (
                                    <div style={{ marginTop: "10px", padding: "10px 12px", borderRadius: "10px", background: "var(--bg-soft)", border: "1px solid var(--border)", fontSize: "12.5px", color: "var(--ink)" }}>
                                        <strong>Sample Framework:</strong> {item.question.answer}
                                    </div>
                                )}
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "10px", borderTop: "1px solid var(--border)", gap: "8px" }}>
                                {item.question.answer ? (
                                    <button
                                        type="button"
                                        className="btn-edit-soft"
                                        onClick={() => setOpenAnswers((p) => ({ ...p, [item.question.id]: !p[item.question.id] }))}
                                    >
                                        {openAnswers[item.question.id] ? "Hide Guide" : "Sample Answer"}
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

export default HrHub;
