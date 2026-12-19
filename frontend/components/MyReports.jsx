"use client";

import { ClipboardList } from "lucide-react";

import ItemCard from "./ItemCard";


export default function MyReports({
    reports,
    onSelect,
    onEdit,
    onAction,
    onNewReport
}) {

    return (

        <>

            <div className="pageHeading">

                <h1>My reports</h1>

                <p>
                    Manage your posts and mark returned items
                    as resolved.
                </p>

            </div>

            {reports.length > 0 ? (

                <div className="cards">

                    {reports.map(report => (

                        <div key={report.id}>

                            <ItemCard
                                item={report}
                                onClick={onSelect}
                            />

                            <div className="cardActions">

                                <button
                                    onClick={() => onEdit(report)}
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() =>
                                        onAction(report, "status")
                                    }
                                >

                                    {
                                        report.status === "open"
                                            ? "Resolve"
                                            : "Reopen"
                                    }

                                </button>

                                <button
                                    className="dangerText"
                                    onClick={() =>
                                        onAction(report, "delete")
                                    }
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            ) : (

                <div className="empty">

                    <ClipboardList size={42} />

                    <h3>No reports yet</h3>

                    <button
                        className="primary"
                        onClick={onNewReport}
                    >
                        Report an item
                    </button>

                </div>

            )}

        </>

    );
}