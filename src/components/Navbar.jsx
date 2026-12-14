import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { fetchCurrentUser, getStoredUser, logoutUser } from "../services/authService";

const MAIN_NAV = [
    { to: "/", label: "Dashboard", icon: "grid" },
    { to: "/coding", label: "Coding Hub", icon: "code" },
    { to: "/interviews", label: "Interview Hub", icon: "mic" },
    { to: "/stats", label: "Analytics", icon: "chart" },
    { to: "/companies", label: "Companies", icon: "building" },
    { to: "/planner", label: "Daily Planner", icon: "calendar" },
    { to: "/revision", label: "Revision & Bookmarks", icon: "refresh" },
];

const TOOLS_NAV = [
    { to: "/roadmap", label: "Roadmap", icon: "map" },
    { to: "/hr", label: "HR Hub", icon: "users" },
    { to: "/aptitude", label: "Aptitude", icon: "brain" },
    { to: "/contest", label: "Contests", icon: "trophy" },
    { to: "/eligibility", label: "Eligibility", icon: "check" },
    { to: "/notes", label: "Notes Hub", icon: "book" },
    { to: "/resume-prep", label: "Resume Prep", icon: "file" },
];

function NavIcon({ name }) {
    const props = { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
    switch (name) {
        case "grid":
            return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>;
        case "code":
            return <svg {...props}><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>;
        case "mic":
            return <svg {...props}><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>;
        case "chart":
            return <svg {...props}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
        case "building":
            return <svg {...props}><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4" /><path d="M8 6h.01" /><path d="M16 6h.01" /><path d="M8 10h.01" /><path d="M16 10h.01" /><path d="M8 14h.01" /><path d="M16 14h.01" /></svg>;
        case "briefcase":
            return <svg {...props}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>;
        case "calendar":
            return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
        case "refresh":
            return <svg {...props}><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>;
        case "map":
            return <svg {...props}><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" /><line x1="9" y1="3" x2="9" y2="18" /><line x1="15" y1="6" x2="15" y2="21" /></svg>;
        case "users":
            return <svg {...props}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
        case "brain":
            return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M9 10h.01" /><path d="M15 10h.01" /><path d="M9.5 15a3.5 3.5 0 0 0 5 0" /></svg>;
        case "trophy":
            return <svg {...props}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>;
        case "check":
            return <svg {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
        case "book":
            return <svg {...props}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>;
        case "sparkles":
            return <svg {...props}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" /></svg>;
        case "file":
        default:
            return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>;
    }
}

function Navbar({ darkMode, setDarkMode }) {
    const location = useLocation();
    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);
    const [navQuery, setNavQuery] = useState("");
    const [user, setUser] = useState(() => getStoredUser());

    useEffect(() => {
        if (!user?.name) {
            fetchCurrentUser()
                .then(setUser)
                .catch(() => {});
        }
    }, [user?.name]);

    const closeMenu = () => setIsOpen(false);

    const isActive = (path) => {
        if (path === "/companies" && location.pathname.startsWith("/company/")) {
            return true;
        }
        return location.pathname === path;
    };

    const handleLogout = () => {
        logoutUser();
        closeMenu();
        navigate("/login");
    };

    const filteredMain = useMemo(() => {
        if (!navQuery.trim()) return MAIN_NAV;
        return MAIN_NAV.filter((item) => item.label.toLowerCase().includes(navQuery.toLowerCase()));
    }, [navQuery]);

    const filteredTools = useMemo(() => {
        if (!navQuery.trim()) return TOOLS_NAV;
        return TOOLS_NAV.filter((item) => item.label.toLowerCase().includes(navQuery.toLowerCase()));
    }, [navQuery]);

    const displayName = (user?.name || user?.email?.split("@")[0] || "Student")
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const initials = displayName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "P";

    return (
        <>
            <button
                type="button"
                className="mobile-menu-button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle navigation"
            >
                {isOpen ? "✕" : "☰"}
            </button>

            <div
                className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
                onClick={closeMenu}
            />

            <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
                <div className="sidebar-top">
                    <Link to="/" className="brand" onClick={closeMenu}>
                        <span className="brand-mark">P</span>
                        <span>PrepTrack</span>
                    </Link>
                </div>

                <label className="sidebar-search">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search..."
                        value={navQuery}
                        onChange={(e) => setNavQuery(e.target.value)}
                    />
                    <span className="kbd-badge">⌘K</span>
                </label>

                <nav className="sidebar-nav" aria-label="Main navigation">
                    {filteredMain.map((item) => (
                        <Link
                            key={item.to}
                            className={`nav-item ${isActive(item.to) ? "active" : ""}`}
                            to={item.to}
                            onClick={closeMenu}
                        >
                            <NavIcon name={item.icon} />
                            <span>{item.label}</span>
                        </Link>
                    ))}

                    {filteredTools.length > 0 && (
                        <>
                            <p className="nav-label">Tools &amp; Prep</p>
                            {filteredTools.map((item) => (
                                <Link
                                    key={item.to}
                                    className={`nav-item ${isActive(item.to) ? "active" : ""}`}
                                    to={item.to}
                                    onClick={closeMenu}
                                >
                                    <NavIcon name={item.icon} />
                                    <span>{item.label}</span>
                                </Link>
                            ))}
                        </>
                    )}
                </nav>

                <div className="sidebar-bottom">
                    <button
                        type="button"
                        className="theme-toggle-row"
                        onClick={() => setDarkMode((prev) => !prev)}
                        aria-label="Toggle Dark Mode"
                    >
                        <span className="theme-toggle-left">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </svg>
                            <span>Dark Mode</span>
                        </span>
                        <span className={`toggle-switch ${darkMode ? "on" : ""}`}>
                            <span className="toggle-knob" />
                        </span>
                    </button>

                    <div className="sidebar-user-card">
                        <div className="user-avatar">{initials}</div>
                        <div className="user-meta">
                            <strong>{displayName}</strong>
                            <span>{user?.email || "Placement Prep"}</span>
                        </div>
                        <button
                            type="button"
                            className="icon-btn-subtle"
                            onClick={handleLogout}
                            title="Logout"
                            aria-label="Logout"
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}

export default Navbar;
