import { useState } from "react";
import { aptitudeData } from "../data/aptitudeData";

function AptitudeHub() {
    const [tab, setTab] = useState("PRACTICE"); // PRACTICE | SYLLABUS
    const [selectedOptions, setSelectedOptions] = useState({});
    const [checked, setChecked] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("preptrack_aptitude_done") || "{}");
        } catch {
            return {};
        }
    });

    const toggleTopic = (key) => {
        setChecked((prev) => {
            const next = { ...prev, [key]: !prev[key] };
            localStorage.setItem("preptrack_aptitude_done", JSON.stringify(next));
            return next;
        });
    };

    const allQuestions = aptitudeData.flatMap((cat) =>
        (cat.practiceQuestions || []).map((q) => ({ ...q, category: cat.category }))
    );

    const answeredCount = Object.keys(selectedOptions).length;
    const correctCount = allQuestions.filter((q) => selectedOptions[q.id] === q.answer).length;

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Aptitude Hub</h1>
                    <p>Practice placement MCQs with instant explanations and track syllabus coverage.</p>
                </div>
                <div className="filter-pills">
                    <button
                        type="button"
                        className={`filter-pill ${tab === "PRACTICE" ? "active" : ""}`}
                        onClick={() => setTab("PRACTICE")}
                    >
                        Practice Quiz ({correctCount}/{allQuestions.length})
                    </button>
                    <button
                        type="button"
                        className={`filter-pill ${tab === "SYLLABUS" ? "active" : ""}`}
                        onClick={() => setTab("SYLLABUS")}
                    >
                        Topic Checklist
                    </button>
                </div>
            </header>

            {tab === "PRACTICE" ? (
                <>
                    <div className="saas-card" style={{ marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                        <div>
                            <strong style={{ fontSize: "14px" }}>Score: {correctCount} / {allQuestions.length}</strong>
                            <span className="card-sub" style={{ marginLeft: "10px" }}>({answeredCount} attempted)</span>
                        </div>
                        {answeredCount > 0 && (
                            <button type="button" className="btn-outline btn-sm" onClick={() => setSelectedOptions({})}>
                                Reset Quiz
                            </button>
                        )}
                    </div>

                    <div className="cards-grid-3">
                        {allQuestions.map((q) => {
                            const chosen = selectedOptions[q.id];
                            const isAnswered = Boolean(chosen);
                            const isCorrect = chosen === q.answer;
                            return (
                                <section key={q.id} className="module-card">
                                    <div>
                                        <span className="status-badge purple" style={{ marginBottom: "10px" }}>{q.category}</span>
                                        <h3 style={{ marginTop: "4px", fontSize: "14.5px", lineHeight: 1.45 }}>{q.question}</h3>

                                        <div style={{ display: "flex", flexDirection: "column", gap: "7px", marginTop: "12px" }}>
                                            {q.options.map((opt) => {
                                                const active = chosen === opt;
                                                let border = "1px solid var(--border)";
                                                let bg = "var(--bg-soft)";
                                                if (isAnswered && opt === q.answer) {
                                                    border = "1px solid var(--success)";
                                                    bg = "var(--tint-green)";
                                                } else if (active && !isCorrect) {
                                                    border = "1px solid var(--danger)";
                                                    bg = "var(--tint-rose)";
                                                }
                                                return (
                                                    <button
                                                        key={opt}
                                                        type="button"
                                                        onClick={() => setSelectedOptions((prev) => ({ ...prev, [q.id]: opt }))}
                                                        style={{
                                                            textAlign: "left",
                                                            padding: "8px 11px",
                                                            borderRadius: "9px",
                                                            border,
                                                            background: bg,
                                                            color: "var(--ink)",
                                                            fontSize: "13px",
                                                            fontWeight: active ? 700 : 500,
                                                            cursor: "pointer",
                                                        }}
                                                    >
                                                        {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {isAnswered && (
                                        <div style={{ marginTop: "10px", padding: "10px 12px", borderRadius: "10px", background: isCorrect ? "var(--tint-green)" : "var(--tint-amber)", fontSize: "12px", color: "var(--ink)" }}>
                                            <strong>{isCorrect ? "✓ Correct! " : `Answer: ${q.answer}. `}</strong>
                                            {q.explanation}
                                        </div>
                                    )}
                                </section>
                            );
                        })}
                    </div>
                </>
            ) : (
                <div className="cards-grid-3">
                    {aptitudeData.map((item, index) => (
                        <section key={index} className="saas-card">
                            <div className="card-head">
                                <h2>{item.category}</h2>
                                <span className="status-badge purple">{item.topics.length} Topics</span>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                {item.topics.map((topic) => {
                                    const key = `${item.category}:${topic}`;
                                    const isDone = Boolean(checked[key]);
                                    return (
                                        <label
                                            key={topic}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "10px",
                                                padding: "9px 11px",
                                                borderRadius: "10px",
                                                border: "1px solid var(--border)",
                                                background: isDone ? "var(--tint-purple)" : "var(--bg-soft)",
                                                cursor: "pointer",
                                                fontSize: "13.5px",
                                                fontWeight: 600,
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isDone}
                                                onChange={() => toggleTopic(key)}
                                                style={{ accentColor: "var(--primary)" }}
                                            />
                                            <span style={{ textDecoration: isDone ? "line-through" : "none", color: isDone ? "var(--muted)" : "var(--ink)" }}>
                                                {topic}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AptitudeHub;
