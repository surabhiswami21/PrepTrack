import { Navigate, Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

function ProtectedRoute({ darkMode, setDarkMode }) {
    const token = localStorage.getItem("jwtToken");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className={`app-shell ${darkMode ? "dark-theme" : ""}`}>
            <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
            <main className="main-content">
                <Outlet />
                <Footer />
            </main>
        </div>
    );
}

export default ProtectedRoute;
