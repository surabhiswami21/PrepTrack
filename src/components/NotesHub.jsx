import { useState } from "react";
import { notesData } from "../data/notesData";

function NotesHub() {
    const [search, setSearch] = useState("");

    const filtered = notesData.filter((item) =>
        `${item.subject} ${item.tag || ""} ${item.notes.join(" ")}`.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Quick Revision Notes</h1>
                    <p>High-yield CS fundamentals, SQL cheatsheets, and DSA complexity patterns.</p>
                </div>
                <label className="search-input-box">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input placeholder="Filter notes (e.g., SQL, Deadlock, JWT)..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </label>
            </header>

            {filtered.length === 0 ? (
                <div className="saas-card empty-state">No notes match &quot;{search}&quot;.</div>
            ) : (
                <div className="cards-grid-3">
                    {filtered.map((item, index) => (
                        <section key={index} className="saas-card">
                            <div className="card-head">
                                <div>
                                    <h2>{item.subject}</h2>
                                    {item.tag && <span className="card-sub">{item.tag}</span>}
                                </div>
                                <span className="status-badge blue">{item.notes.length} Points</span>
                            </div>
                            <ul style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "9px", fontSize: "13px", lineHeight: 1.5, color: "var(--ink-secondary)" }}>
                                {item.notes.map((note, i) => (
                                    <li key={i}>{note}</li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}

export default NotesHub;
