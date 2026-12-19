"use client";

import {
    Menu,
    ChevronRight,
    Plus
} from "lucide-react";


// Section titles
const pageTitles = {
    browse: "Explore reports",
    chat: "AI assistant",
    report: "Report an item",
    mine: "My reports"
};


export default function Header({
    view,
    health,
    onToggleMenu,
    onNewReport
}) {

    return (

        <header>

            <div className="headerLeft">

                <button
                    className="iconButton mobile"
                    aria-label="Menu"
                    onClick={onToggleMenu}
                >

                    <Menu />

                </button>

                <span>Campus portal</span>

                <ChevronRight size={15} />

                <strong>
                    {pageTitles[view]}
                </strong>

            </div>

            <div className="headerRight">

                {health && (

                    <span className="connection">

                        <i />

                        {
                            health.storage === "mongodb"
                                ? "MongoDB connected"
                                : "Local demo"
                        }

                    </span>

                )}

                <button
                    className="primary"
                    onClick={onNewReport}
                >

                    <Plus size={18} />

                    <span>New report</span>

                </button>

            </div>

        </header>

    );
}