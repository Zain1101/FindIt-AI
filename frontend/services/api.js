// FastAPI backend URL
export const API_URL = (
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8000"
).replace(/\/$/, "");


// Common API request function
export async function request(path, options = {}) {

    const { token, ...requestOptions } = options;

    const headers = {};

    // JSON header for normal requests
    if (!(requestOptions.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    // Attach JWT token for protected routes
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(
        API_URL + path,
        {
            ...requestOptions,

            headers: {
                ...headers,
                ...requestOptions.headers
            }
        }
    );

    // Handle API errors
    if (!response.ok) {

        let error;

        try {
            error = await response.json();
        } catch {
            error = null;
        }

        throw new Error(
            typeof error?.detail === "string"
                ? error.detail
                : "Unable to complete the request."
        );
    }

    // Handle empty responses
    if (response.status === 204) {
        return null;
    }

    return response.json();
}