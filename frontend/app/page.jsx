"use client";

import { useState, useEffect } from "react";

import { Check, X } from "lucide-react";


// Import application components
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import AuthModal from "../components/AuthModal";
import BrowseReports from "../components/BrowseReports";
import ReportForm from "../components/ReportForm";
import MyReports from "../components/MyReports";
import ReportDetails from "../components/ReportDetails";
import Chatbot from "../components/Chatbot";


// Import API service
import { request } from "../services/api";


export default function Home() {

    // Navigation state
    const [view, setView] = useState("browse");

    const [menuOpen, setMenuOpen] = useState(false);


    // Authentication state
    const [user, setUser] = useState(null);

    const [token, setToken] = useState("");

    const [ready, setReady] = useState(false);

    const [authMode, setAuthMode] = useState(null);

    const [requestedView, setRequestedView] = useState(null);


    // Report state
    const [reports, setReports] = useState([]);

    const [myReports, setMyReports] = useState([]);

    const [selectedReport, setSelectedReport] = useState(null);

    const [editing, setEditing] = useState(null);


    // Application status
    const [health, setHealth] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [notice, setNotice] = useState("");


    // Restore login and check backend on initial page load
    useEffect(() => {

        async function initializeApplication() {

            const savedToken = sessionStorage.getItem(
                "findit_token"
            );

            try {

                if (savedToken) {

                    const profile = await request(
                        "/auth/me",
                        { token: savedToken }
                    );

                    setToken(savedToken);

                    setUser(profile);

                }

            } catch {

                sessionStorage.removeItem("findit_token");

                setToken("");

                setUser(null);

            } finally {

                setReady(true);

            }

            try {

                const backendHealth = await request("/health");

                setHealth(backendHealth);

            } catch {

                setHealth(null);

            }

        }

        initializeApplication();

        loadReports();

    }, []);


    // Load personal reports whenever the user logs in
    useEffect(() => {

        if (user && token) {

            loadMyReports(token);

        } else {

            setMyReports([]);

        }

    }, [user, token]);


    // Fetch all public reports
    async function loadReports() {

        setLoading(true);

        setError("");

        try {

            const data = await request(
                "/reports?status=all"
            );

            setReports(data);

        } catch {

            setError(
                "Cannot connect to the backend. Make sure FastAPI is running."
            );

        } finally {

            setLoading(false);

        }
    }


    // Fetch the current user's reports
    async function loadMyReports(accessToken = token) {

        try {

            const data = await request(
                "/reports/mine",
                { token: accessToken }
            );

            setMyReports(data);

        } catch (error) {

            setError(error.message);

        }
    }


    // Refresh report data
    async function refreshReports() {

        await loadReports();

        if (token) {

            await loadMyReports(token);

        }
    }


    // Handle navigation
    function navigate(nextView) {

        setMenuOpen(false);

        setNotice("");

        // Require authentication for protected sections
        if (
            ["report", "mine"].includes(nextView)
            && !user
        ) {

            setRequestedView(nextView);

            setAuthMode("login");

            return;

        }

        if (nextView === "report") {

            setEditing(null);

        }

        setView(nextView);

    }


    // Open authentication modal
    function openLogin() {

        setRequestedView(null);

        setAuthMode("login");

    }


    // Handle successful login or registration
    function handleAuthSuccess(data) {

        sessionStorage.setItem(
            "findit_token",
            data.access_token
        );

        setToken(data.access_token);

        setUser(data.user);

        setAuthMode(null);

        setNotice("Signed in successfully.");

        if (requestedView) {

            setView(requestedView);

            setRequestedView(null);

        }
    }


    // Logout user
    function logout() {

        sessionStorage.removeItem("findit_token");

        setToken("");

        setUser(null);

        setMyReports([]);

        setEditing(null);

        setSelectedReport(null);

        setView("browse");

        setNotice("You have been signed out.");

    }


    // Open an existing report for editing
    function editReport(report) {

        setEditing(report);

        setSelectedReport(null);

        setView("report");

    }


    // Handle successful report creation or update
    async function handleReportSuccess(message) {

        await refreshReports();

        setEditing(null);

        setView("mine");

        setNotice(message);

    }


    // Delete or resolve reports
    async function handleReportAction(report, action) {

        try {

            if (action === "delete") {

                const confirmed = window.confirm(
                    "Delete this report permanently?"
                );

                if (!confirmed) {
                    return;
                }

                await request(
                    `/reports/${report.id}`,
                    {
                        method: "DELETE",
                        token
                    }
                );

                setSelectedReport(null);

                setNotice("Report deleted successfully.");

            } else {

                const newStatus =
                    report.status === "open"
                        ? "resolved"
                        : "open";

                const updatedReport = await request(

                    `/reports/${report.id}/status`,

                    {
                        method: "PATCH",
                        token,
                        body: JSON.stringify({
                            status: newStatus
                        })
                    }

                );

                setSelectedReport(previous =>
                    previous?.id === report.id
                        ? updatedReport
                        : previous
                );

                setNotice("Report status updated.");

            }

            await refreshReports();

        } catch (error) {

            setError(error.message);

            setSelectedReport(null);

        }
    }


    // Main application layout
    return (

        <div className="shell">

            <Sidebar
                view={view}
                onNavigate={navigate}
                menuOpen={menuOpen}
                ready={ready}
                user={user}
                onLogin={openLogin}
                onLogout={logout}
            />


            <div className="main">

                <Header
                    view={view}
                    health={health}
                    onToggleMenu={() =>
                        setMenuOpen(previous => !previous)
                    }
                    onNewReport={() => navigate("report")}
                />


                <main>

                    {/* Success notification */}

                    {notice && (

                        <div className="notice" role="status">

                            <Check size={18} />

                            {notice}

                            <button
                                className="iconButton"
                                aria-label="Dismiss notification"
                                onClick={() => setNotice("")}
                            >
                                <X size={17} />
                            </button>

                        </div>

                    )}


                    {/* Error notification */}

                    {error && (

                        <div className="error">

                            {error}

                            <button onClick={refreshReports}>
                                Retry
                            </button>

                        </div>

                    )}


                    {/* Public reports page */}

                    {view === "browse" && (

                        <BrowseReports
                            reports={reports}
                            loading={loading}
                            onNavigate={navigate}
                            onSelect={setSelectedReport}
                        />

                    )}


                    {/* Personal reports page */}

                    {view === "mine" && (

                        <MyReports
                            reports={myReports}
                            onSelect={setSelectedReport}
                            onEdit={editReport}
                            onAction={handleReportAction}
                            onNewReport={() => navigate("report")}
                        />

                    )}


                    {/* Create or edit report page */}

                    {view === "report" && (

                        <ReportForm
                            key={editing?.id || "new"}
                            editing={editing}
                            token={token}
                            onSuccess={handleReportSuccess}
                            onCancel={() => navigate("browse")}
                        />

                    )}


                    {/* Keep chatbot mounted to preserve chat history */}

                    <div hidden={view !== "chat"}>

                        <Chatbot
                            health={health}
                            active={view === "chat"}
                            onSelect={setSelectedReport}
                        />

                    </div>

                </main>

            </div>


            {/* Authentication modal */}

            {authMode && (

                <AuthModal
                    mode={authMode}
                    onModeChange={setAuthMode}
                    onSuccess={handleAuthSuccess}
                    onClose={() => {

                        setAuthMode(null);

                        setRequestedView(null);

                    }}
                />

            )}


            {/* Report details modal */}

            {selectedReport && (

                <ReportDetails
                    item={selectedReport}
                    user={user}
                    onClose={() => setSelectedReport(null)}
                    onEdit={editReport}
                    onAction={handleReportAction}
                />

            )}

        </div>

    );
}