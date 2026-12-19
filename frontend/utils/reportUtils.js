// Available report categories
export const CATEGORIES = [
    "Electronics",
    "Bottles & drinkware",
    "Bags",
    "Keys",
    "Documents",
    "Wallets",
    "Clothing",
    "Other"
];


// Get today's date
export function today() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Initial report form values
export function createEmptyReport() {

    return {
        type: "lost",
        title: "",
        description: "",
        category: "Other",
        location: "",
        event_date: today(),
        contact: ""
    };
}


// Display date in readable format
export function formatDate(date) {

    return new Date(
        date + "T00:00:00"
    ).toLocaleDateString(
        "en-GB",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}