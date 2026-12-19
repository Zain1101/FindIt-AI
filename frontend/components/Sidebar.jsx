"use client";

import {
    Search,
    LayoutGrid,
    MessageCircle,
    Plus,
    ClipboardList,
    LogIn,
    LogOut,
    ShieldCheck,
    Sparkles
} from "lucide-react";


// Navigation menu items
const menuItems = [
    {
        id: "browse",
        label: "Explore reports",
        icon: LayoutGrid
    },
    {
        id: "chat",
        label: "AI assistant",
        icon: MessageCircle
    },
    {
        id: "report",
        label: "Report an item",
        icon: Plus
    },
    {
        id: "mine",
        label: "My reports",
        icon: ClipboardList
    }
];


// Logo component
function Logo() {

    return (

        <div className="logo">

            <span className="logoMark">

                <Search size={22} strokeWidth={3} />

                <span />

            </span>

            <div>

                findit<span className="logoAi">.ai</span>

                <small>Campus lost & found</small>

            </div>

        </div>

    );
}


// Main sidebar component
export default function Sidebar({
    view,
    onNavigate,
    menuOpen,
    ready,
    user,
    onLogin,
    onLogout
}) {

    return (

        <aside
            className={
                "sidebar " + (menuOpen ? "show" : "")
            }
        >

            <Logo />

            <nav>

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    return (

                        <button
                            key={item.id}

                            className={
                                view === item.id
                                    ? "nav active"
                                    : "nav"
                            }

                            onClick={() => onNavigate(item.id)}
                        >

                            <Icon size={19} />

                            {item.label}

                            {item.id === "chat" && (

                                <Sparkles
                                    size={14}
                                    className="navSpark"
                                />

                            )}

                        </button>

                    );

                })}

            </nav>

            <div className="asideBottom">

                <div className="safety">

                    <ShieldCheck size={24} />

                    <strong>Community first</strong>

                    <p>
                        Verify ownership before returning
                        valuables. Meet in a safe, public place.
                    </p>

                </div>

                {ready && user ? (

                    <>

                        <div className="profile">

                            <span className="avatar">
                                {user.name[0].toUpperCase()}
                            </span>

                            <div>

                                <b>{user.name}</b>

                                <small>{user.email}</small>

                            </div>

                        </div>

                        <button
                            className="nav"
                            onClick={onLogout}
                        >

                            <LogOut size={18} />

                            Sign out

                        </button>

                    </>

                ) : (

                    <button
                        className="primary full"
                        onClick={onLogin}
                    >

                        <LogIn size={17} />

                        Sign in

                    </button>

                )}

            </div>

        </aside>

    );
}