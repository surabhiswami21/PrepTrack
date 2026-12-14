import { useState, useEffect, useCallback } from "react";
import api, { getApiErrorMessage } from "../services/api";

function ContestTracker() {
    const [platform, setPlatform] = useState("");
    const [contestName, setContestName] = useState("");
    const [rating, setRating] = useState("");
    const [rank, setRank] = useState("");
    const [contestList, setContestList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchContests = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await api.get("/api/contest/all");
            setContestList(response.data || []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load contests."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(fetchContests);
    }, [fetchContests]);

    const addContest = async (e) => {
        e.preventDefault();
        if (!platform.trim() || !contestName.trim() || rating === "" || rank === "") {
            setError("Please fill all contest fields.");
            return;
        }
        try {
            setError("");
            await api.post("/api/contest/save", {
                platform: platform.trim(),
                contestName: contestName.trim(),
                rating: Number(rating),
                rank: Number(rank),
                date: new Date().toLocaleDateString(),
            });
            setPlatform("");
            setContestName("");
            setRating("");
            setRank("");
            await fetchContests();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to save contest."));
        }
    };

    const deleteContest = async (id) => {
        try {
            setError("");
            await api.delete(`/api/contest/delete/${id}`);
            await fetchContests();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete contest."));
        }
    };

    const bestRank = contestList.length ? Math.min(...contestList.map((c) => c.rank)) : "-";
    const maxRating = contestList.length ? Math.max(...contestList.map((c) => c.rating)) : "-";

    return (
        <div className="page-shell">
            <header className="topbar">
                <div className="topbar-title">
                    <h1>Contest Tracker</h1>
                    <p>Record competitive programming contests across LeetCode, Codeforces, and CodeChef.</p>
                </div>
            </header>

            {error && <div className="alert-banner error" role="alert"><span>{error}</span></div>}

            <div className="cards-grid-3" style={{ marginBottom: "20px" }}>
                <div className="saas-card">
                    <span className="kpi-label">Contests Logged</span>
                    <div className="kpi-value" style={{ marginTop: "4px" }}>{contestList.length}</div>
                </div>
                <div className="saas-card">
                    <span className="kpi-label">Peak Rating</span>
                    <div className="kpi-value" style={{ marginTop: "4px", color: "var(--primary)" }}>{maxRating}</div>
                </div>
                <div className="saas-card">
                    <span className="kpi-label">Best Rank</span>
                    <div className="kpi-value" style={{ marginTop: "4px", color: "var(--success)" }}>{bestRank}</div>
                </div>
            </div>

            <section className="saas-card" style={{ marginBottom: "20px" }}>
                <div className="card-head">
                    <h2>Log Contest</h2>
                </div>
                <form className="form-grid" onSubmit={addContest}>
                    <input
                        className="saas-input"
                        type="text"
                        placeholder="Platform (LeetCode, Codeforces)"
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value)}
                    />
                    <input
                        className="saas-input"
                        type="text"
                        placeholder="Contest Name"
                        value={contestName}
                        onChange={(e) => setContestName(e.target.value)}
                    />
                    <input
                        className="saas-input"
                        type="number"
                        placeholder="Rating"
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                    />
                    <input
                        className="saas-input"
                        type="number"
                        placeholder="Rank"
                        value={rank}
                        onChange={(e) => setRank(e.target.value)}
                    />
                    <button type="submit" className="btn-primary">+ Add Contest</button>
                </form>
            </section>

            <section className="saas-card">
                <div className="card-head">
                    <h2>Contest History</h2>
                </div>
                {loading ? (
                    <p className="card-sub">Loading contests...</p>
                ) : contestList.length === 0 ? (
                    <div className="empty-state">No contests recorded yet.</div>
                ) : (
                    <div className="table-scroll">
                        <table className="saas-table">
                            <thead>
                                <tr>
                                    <th>Platform</th>
                                    <th>Contest</th>
                                    <th>Rating</th>
                                    <th>Rank</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {contestList.map((contest) => (
                                    <tr key={contest.id}>
                                        <td><span className="status-badge purple">{contest.platform}</span></td>
                                        <td style={{ fontWeight: 700, color: "var(--ink)" }}>{contest.contestName}</td>
                                        <td>{contest.rating}</td>
                                        <td>#{contest.rank}</td>
                                        <td>{contest.date}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="btn-danger-soft"
                                                onClick={() => deleteContest(contest.id)}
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
        </div>
    );
}

export default ContestTracker;
