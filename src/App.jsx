import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./components/Dashboard";
import Revision from "./components/Revision";
import CompanyExplorer from "./components/CompanyExplorer";
import CompanyDetails from "./components/CompanyDetails";
import InterviewHub from "./components/InterviewHub";
import CodingHub from "./components/CodingHub";
import ResumePrep from "./components/ResumePrep";
import HrHub from "./components/HrHub";
import AptitudeHub from "./components/AptitudeHub";
import NotesHub from "./components/NotesHub";
import RoadmapHub from "./components/RoadmapHub";
import StatsHub from "./components/StatsHub";
import DailyPlanner from "./components/DailyPlanner";
import EligibilityChecker from "./components/EligibilityChecker";
import ContestTracker from "./components/ContestTracker";

import Login from "./components/Login";
import Register from "./components/Register";
import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

function App() {
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem("preptrack_dark_mode") === "true";
    });

    useEffect(() => {
        localStorage.setItem("preptrack_dark_mode", String(darkMode));
        document.body.classList.toggle("dark-theme", darkMode);
    }, [darkMode]);

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute darkMode={darkMode} setDarkMode={setDarkMode} />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/revision" element={<Revision />} />
                    <Route path="/companies" element={<CompanyExplorer />} />
                    <Route path="/company/:id" element={<CompanyDetails />} />
                    <Route path="/interviews" element={<InterviewHub />} />
                    <Route path="/coding" element={<CodingHub />} />
                    <Route path="/resume-prep" element={<ResumePrep />} />
                    <Route path="/resume" element={<ResumePrep />} />
                    <Route path="/hr" element={<HrHub />} />
                    <Route path="/aptitude" element={<AptitudeHub />} />
                    <Route path="/notes" element={<NotesHub />} />
                    <Route path="/roadmap" element={<RoadmapHub />} />
                    <Route path="/stats" element={<StatsHub />} />
                    <Route path="/planner" element={<DailyPlanner />} />
                    <Route path="/eligibility" element={<EligibilityChecker />} />
                    <Route path="/contest" element={<ContestTracker />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
