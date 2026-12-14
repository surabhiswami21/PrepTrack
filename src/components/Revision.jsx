import { useCallback, useEffect, useState } from "react";
import api, { getApiErrorMessage } from "../services/api";

function Revision() {
    const [activeTab, setActiveTab] = useState("REVISIONS");
    const [subject, setSubject] = useState("");
    const [topic, setTopic] = useState("");
    const [revisionList, setRevisionList] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const fetchAll = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [revRes, bmRes] = await Promise.all([
                api.get("/api/revision/all"),
                api.get("/api/bookmarks/all"),
            ]);
            setRevisionList(revRes.data || []);
            setBookmarks(bmRes.data || []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load revision data."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(fetchAll);
    }, [fetchAll]);

    const saveRevision = async (e) => {
        e.preventDefault();
        setError("");
        setNotice("");
        if (!subject.trim() || !topic.trim()) {
            setError("Please enter both subject and topic.");
            return;
        }
        try {
            await api.post("/api/revision/save", {
                subject: subject.trim(),
                topic: topic.trim(),
            });
            setSubject("");
            setTopic("");
            setNotice("Revision topic logged.");
            await fetchAll();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to save revision."));
        }
    };

    const deleteRevision = async (id) => {
        setError("");
        try {
            await api.delete(`/api/revision/delete/${id}`);
            setNotice("Revision entry deleted.");
            await fetchAll();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete revision."));
        }
    };

    const deleteBookmark = async (id) => {
        setError("");
        try {
            await api.delete(`/api/bookmarks/delete/${id}`);
            setNotice("Bookmark removed.");
            await fetchAll();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to remove bookmark."));
        }
    };

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Revision &amp; Bookmarks</h1>
                    <p>Track revised subjects and review questions bookmarked across PrepTrack.</p>
                </div>
                <div className="filter-pills">
                    <button
                        type="button"
                        className={`filter-pill ${activeTab === "REVISIONS" ? "active" : ""}`}
                        onClick={() => setActiveTab("REVISIONS")}
                    >
                        Revisions ({revisionList.length})
                    </button>
                    <button
                        type="button"
                        className={`filter-pill ${activeTab === "BOOKMARKS" ? "active" : ""}`}
                        onClick={() => setActiveTab("BOOKMARKS")}
                    >
                        Saved Bookmarks ({bookmarks.length})
                    </button>
                </div>
            </header>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}
            {notice && <div className="alert-banner success" role="status"><span>{notice}</span></div>}

            {activeTab === "REVISIONS" ? (
                <>
                    <section className="saas-card" style={{ marginBottom: "20px" }}>
                        <div className="card-head">
                            <h2>Log Revised Topic</h2>
                        </div>
                        <form className="form-grid" onSubmit={saveRevision}>
                            <input
                                className="saas-input"
                                type="text"
                                placeholder="Subject (e.g. DBMS, OS, CN)"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                            />
                            <input
                                className="saas-input"
                                style={{ flex: 1, minWidth: "220px" }}
                                type="text"
                                placeholder="Topic (e.g. Normalization, ACID)"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                            />
                            <button type="submit" className="btn-primary">Save Revision</button>
                        </form>
                    </section>

                    <section className="saas-card">
                        <div className="card-head">
                            <h2>Revision History</h2>
                        </div>
                        {loading ? (
                            <p className="card-sub">Loading revisions...</p>
                        ) : revisionList.length === 0 ? (
                            <div className="empty-state">No revisions logged yet.</div>
                        ) : (
                            <div className="table-scroll">
                                <table className="saas-table">
                                    <thead>
                                        <tr>
                                            <th>Subject</th>
                                            <th>Topic</th>
                                            <th>Date</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {revisionList.map((item) => (
                                            <tr key={item.id}>
                                                <td><span className="status-badge purple">{item.subject}</span></td>
                                                <td style={{ fontWeight: 600, color: "var(--ink)" }}>{item.topic}</td>
                                                <td>{item.createdDate || "Recent"}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn-danger-soft"
                                                        onClick={() => deleteRevision(item.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            ) : (
                <section className="saas-card">
                    <div className="card-head">
                        <h2>Bookmarked Questions</h2>
                    </div>
                    {loading ? (
                        <p className="card-sub">Loading bookmarks...</p>
                    ) : bookmarks.length === 0 ? (
                        <div className="empty-state">
                            No bookmarked questions yet. Bookmark questions in Coding Hub, Interview Hub, or HR Hub!
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {bookmarks.map((bm) => (
                                <div
                                    key={bm.id}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "12px",
                                        padding: "14px 16px",
                                        borderRadius: "12px",
                                        border: "1px solid var(--border)",
                                    }}
                                >
                                    <span style={{ fontWeight: 600, fontSize: "14px", color: "var(--ink)" }}>
                                        {bm.question}
                                    </span>
                                    <button
                                        type="button"
                                        className="btn-danger-soft"
                                        onClick={() => deleteBookmark(bm.id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default Revision;
