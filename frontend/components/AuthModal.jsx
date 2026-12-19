"use client";

import { useState } from "react";

import Modal from "./Modal";

import { request } from "../services/api";


export default function AuthModal({
    mode,
    onModeChange,
    onClose,
    onSuccess
}) {

    // Form input state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    // Request states
    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);


    // Update form input
    function handleChange(event) {

        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    }


    // Submit login or registration form
    async function handleSubmit(event) {

        event.preventDefault();

        setError("");

        setLoading(true);

        try {

            const endpoint =
                mode === "register"
                    ? "/auth/register"
                    : "/auth/login";

            const payload =
                mode === "register"
                    ? formData
                    : {
                        email: formData.email,
                        password: formData.password
                    };

            const result = await request(
                endpoint,
                {
                    method: "POST",
                    body: JSON.stringify(payload)
                }
            );

            // Send authenticated user to parent component
            onSuccess(result);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    }


    // Switch between login and registration
    function switchMode() {

        setError("");

        setFormData({
            name: "",
            email: "",
            password: ""
        });

        onModeChange(
            mode === "login"
                ? "register"
                : "login"
        );
    }


    return (

        <Modal
            title={
                mode === "login"
                    ? "Welcome back"
                    : "Create your account"
            }
            onClose={onClose}
        >

            <p className="muted">

                {
                    mode === "login"
                        ? "Sign in to post and manage reports."
                        : "Join your campus lost and found community."
                }

            </p>

            <form
                className="authForm"
                onSubmit={handleSubmit}
            >

                {mode === "register" && (

                    <label>

                        Full name

                        <input
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            minLength={2}
                            maxLength={80}
                            required
                        />

                    </label>

                )}

                <label>

                    Email

                    <input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                </label>

                <label>

                    Password

                    <input
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        minLength={8}
                        maxLength={128}
                        required
                    />

                </label>

                {error && (

                    <p className="error">
                        {error}
                    </p>

                )}

                <button
                    className="primary full"
                    type="submit"
                    disabled={loading}
                >

                    {
                        loading
                            ? "Please wait..."
                            : mode === "login"
                                ? "Sign in"
                                : "Create account"
                    }

                </button>

            </form>

            <p className="switchAuth">

                {
                    mode === "login"
                        ? "New here?"
                        : "Already have an account?"
                }

                {" "}

                <button onClick={switchMode}>

                    {
                        mode === "login"
                            ? "Create an account"
                            : "Sign in"
                    }

                </button>

            </p>

        </Modal>

    );
}