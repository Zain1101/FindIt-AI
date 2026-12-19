import {
    MapPin,
    CalendarDays,
    ArrowUpRight,
    Package,
    Smartphone,
    Droplets,
    Backpack,
    KeyRound,
    FileText,
    Wallet,
    Shirt
} from "lucide-react";

import { API_URL } from "../services/api";

import { formatDate } from "../utils/reportUtils";


// Category icons
const CATEGORY_ICONS = {
    Electronics: Smartphone,
    "Bottles & drinkware": Droplets,
    Bags: Backpack,
    Keys: KeyRound,
    Documents: FileText,
    Wallets: Wallet,
    Clothing: Shirt,
    Other: Package
};


// Reusable item image component
export function ItemImage({ item }) {

    const Icon = CATEGORY_ICONS[item.category] || Package;

    return (

        <div
            className={
                "itemImage " +
                (
                    item.type === "found"
                        ? "foundImage"
                        : "lostImage"
                )
            }
        >

            {item.image_url ? (

                <img
                    src={API_URL + item.image_url}
                    alt={item.title}
                />

            ) : (

                <Icon
                    size={53}
                    strokeWidth={1.4}
                />

            )}

            <span className={"pill " + item.type}>

                {item.type === "found" ? "Found" : "Lost"}

            </span>

            {item.status === "resolved" && (

                <span className="resolved pill">
                    Resolved
                </span>

            )}

        </div>

    );
}


// Reusable item card
export default function ItemCard({ item, onClick }) {

    return (

        <button
            className="itemCard"
            onClick={() => onClick(item)}
        >

            <ItemImage item={item} />

            <div className="itemBody">

                <span className="category">
                    {item.category}
                </span>

                <h3>{item.title}</h3>

                <p className="itemDescription">
                    {item.description}
                </p>

                <div className="itemMeta">

                    <MapPin size={15} />

                    <span>{item.location}</span>

                </div>

                <div className="itemBottom">

                    <span>

                        <CalendarDays size={14} />

                        {formatDate(item.event_date)}

                    </span>

                    <ArrowUpRight size={18} />

                </div>

            </div>

        </button>

    );
}