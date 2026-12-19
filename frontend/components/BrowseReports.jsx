"use client";

import { useState } from "react";

import {
    Search,
    Plus,
    Sparkles,
    Package,
    Check,
    Backpack,
    KeyRound,
    Droplets
} from "lucide-react";

import ItemCard from "./ItemCard";

import { CATEGORIES } from "../utils/reportUtils";


export default function BrowseReports({
    reports,
    loading,
    onNavigate,
    onSelect
}) {

    const [query, setQuery] = useState("");
    const [type, setType] = useState("");
    const [category, setCategory] = useState("");
    const [status, setStatus] = useState("open");


    // Calculate dashboard statistics
    const lostCount = reports.filter(
        report =>
            report.type === "lost" &&
            report.status === "open"
    ).length;

    const foundCount = reports.filter(
        report =>
            report.type === "found" &&
            report.status === "open"
    ).length;

    const resolvedCount = reports.filter(
        report => report.status === "resolved"
    ).length;


    // Filter reports
    const filteredReports = reports.filter(report => {

        const searchableText = [
            report.title,
            report.description,
            report.location,
            report.category
        ].join(" ").toLowerCase();

        return (

            (!type || report.type === type) &&

            (!category || report.category === category) &&

            (status === "all" || report.status === status) &&

            query.toLowerCase().split(/\s+/).every(
                word => searchableText.includes(word)
            )

        );
    });


    return (

        <>

            {/* Hero section */}

            <section className="hero">

                <div>

                    <div className="eyebrow">
                        <span />
                        YOUR CAMPUS, CONNECTED
                    </div>

                    <h1>
                        Lost something?
                        <br />
                        Let's find it together.
                    </h1>

                    <p>
                        Report missing belongings, discover found
                        items, and reconnect with what matters.
                    </p>

                    <div className="heroActions">

                        <button
                            className="primary"
                            onClick={() => onNavigate("report")}
                        >
                            <Plus size={18} />
                            Report an item
                        </button>

                        <button
                            className="secondary"
                            onClick={() => onNavigate("chat")}
                        >
                            <Sparkles size={18} />
                            Ask FindIt AI
                        </button>

                    </div>

                </div>

                <div className="heroArt" aria-hidden="true">

                    <div className="orbit o1" />
                    <div className="orbit o2" />

                    <div className="artCard artBag">
                        <Backpack size={38} />
                    </div>

                    <div className="artCard artKey">
                        <KeyRound size={30} />
                    </div>

                    <div className="artCard artBottle">
                        <Droplets size={34} />
                    </div>

                    <div className="artSearch">
                        <Search size={55} />
                    </div>

                    <div className="artCheck">
                        <Check size={25} />
                    </div>

                </div>

            </section>


            {/* Dashboard statistics */}

            <div className="stats">

                <div>

                    <span className="statIcon orange">
                        <Package />
                    </span>

                    <div>
                        <small>Open lost reports</small>
                        <strong>{lostCount}</strong>
                    </div>

                </div>

                <div>

                    <span className="statIcon green">
                        <Search />
                    </span>

                    <div>
                        <small>Open found reports</small>
                        <strong>{foundCount}</strong>
                    </div>

                </div>

                <div>

                    <span className="statIcon violet">
                        <Check />
                    </span>

                    <div>
                        <small>Resolved reports</small>
                        <strong>{resolvedCount}</strong>
                    </div>

                </div>

            </div>


            {/* Reports section */}

            <section className="feed">

                <div className="sectionTitle">

                    <div>
                        <h2>Explore reports</h2>
                        <p>
                            Find items reported by the campus community.
                        </p>
                    </div>

                    <span>
                        {filteredReports.length} reports
                    </span>

                </div>


                {/* Search and filters */}

                <div className="filters">

                    <div className="tabs">

                        {[
                            ["", "All items"],
                            ["lost", "Lost"],
                            ["found", "Found"]
                        ].map(([value, label]) => (

                            <button
                                key={value}
                                className={
                                    type === value ? "chosen" : ""
                                }
                                onClick={() => setType(value)}
                            >
                                {label}
                            </button>

                        ))}

                    </div>

                    <label className="search">

                        <Search size={18} />

                        <input
                            placeholder="Search items or locations..."
                            value={query}
                            onChange={event =>
                                setQuery(event.target.value)
                            }
                        />

                    </label>

                    <select
                        value={category}
                        aria-label="Category"
                        onChange={event =>
                            setCategory(event.target.value)
                        }
                    >

                        <option value="">All categories</option>

                        {CATEGORIES.map(item => (

                            <option key={item} value={item}>
                                {item}
                            </option>

                        ))}

                    </select>

                    <select
                        value={status}
                        aria-label="Status"
                        onChange={event =>
                            setStatus(event.target.value)
                        }
                    >
                        <option value="open">Open</option>
                        <option value="resolved">Resolved</option>
                        <option value="all">All statuses</option>
                    </select>

                </div>


                {/* Display filtered reports */}

                {loading ? (

                    <div className="empty">
                        Loading reports...
                    </div>

                ) : filteredReports.length > 0 ? (

                    <div className="cards">

                        {filteredReports.map(report => (

                            <ItemCard
                                key={report.id}
                                item={report}
                                onClick={onSelect}
                            />

                        ))}

                    </div>

                ) : (

                    <div className="empty">

                        <Package size={42} />

                        <h3>No matching reports</h3>

                        <p>
                            Try different filters or create a report.
                        </p>

                        <button
                            className="secondary"
                            onClick={() => onNavigate("report")}
                        >
                            Create a report
                        </button>

                    </div>

                )}

            </section>

        </>

    );
}