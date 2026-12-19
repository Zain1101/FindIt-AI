"use client";

import {
    MapPin,
    CalendarDays
} from "lucide-react";

import Modal from "./Modal";

import { ItemImage } from "./ItemCard";

import { formatDate } from "../utils/reportUtils";


export default function ReportDetails({
    item,
    user,
    onClose,
    onEdit,
    onAction
}) {

    const isOwner = user?.id === item.owner_id;


    return (

        <Modal
            title={item.title}
            onClose={onClose}
        >

            <ItemImage item={item} />

            <div className="detailInfo">

                <span className="category">
                    {item.category}
                </span>

                <p>{item.description}</p>

                <div>

                    <MapPin size={18} />

                    {item.location}

                </div>

                <div>

                    <CalendarDays size={18} />

                    {formatDate(item.event_date)}

                </div>

                <div>

                    <strong>Reported by:</strong>

                    {item.reporter}

                </div>

                <div>

                    <strong>Contact:</strong>

                    {item.contact}

                </div>

            </div>

            {/* Only show management buttons to the owner */}

            {isOwner && (

                <div className="cardActions">

                    <button
                        onClick={() => onEdit(item)}
                    >
                        Edit report
                    </button>

                    <button
                        onClick={() => onAction(item, "status")}
                    >

                        {
                            item.status === "open"
                                ? "Mark resolved"
                                : "Reopen report"
                        }

                    </button>

                    <button
                        className="dangerText"
                        onClick={() => onAction(item, "delete")}
                    >
                        Delete
                    </button>

                </div>

            )}

        </Modal>

    );
}