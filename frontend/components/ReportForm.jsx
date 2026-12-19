"use client";

import { useState } from "react";

import {
    ImagePlus,
    ArrowUpRight
} from "lucide-react";

import { request } from "../services/api";

import {
    CATEGORIES,
    createEmptyReport,
    today
} from "../utils/reportUtils";


export default function ReportForm({
    editing,
    token,
    onSuccess,
    onCancel
}) {

    // Initialize form using an existing or empty report
    const [form, setForm] = useState(() => {

        if (!editing) {
            return createEmptyReport();
        }

        return Object.fromEntries(

            Object.keys(createEmptyReport()).map(
                key => [key, editing[key]]
            )

        );
    });

    const [photo, setPhoto] = useState(null);
    const [removePhoto, setRemovePhoto] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);


    // Update a form field
    function updateField(name, value) {

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

    }


    // Submit report to FastAPI
    async function handleSubmit(event) {

        event.preventDefault();

        setSaving(true);
        setError("");

        try {

            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, value);
            });

            if (photo) {
                formData.append("image", photo);
            }

            if (editing) {
                formData.append(
                    "remove_image",
                    String(removePhoto)
                );
            }

            const endpoint = editing
                ? `/reports/${editing.id}`
                : "/reports";

            await request(endpoint, {

                method: editing ? "PUT" : "POST",

                token: token,

                body: formData

            });

            onSuccess(
                editing
                    ? "Report updated successfully."
                    : "Report published successfully."
            );

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }
    }


    return (

        <>

            <div className="pageHeading">

                <h1>
                    {editing ? "Edit report" : "Report an item"}
                </h1>

                <p>
                    Share information to help reunite an item
                    with its owner.
                </p>

            </div>

            <form
                className="formCard"
                onSubmit={handleSubmit}
            >

                <h2>Item details</h2>

                {/* Report type */}

                <div className="typeChoice">

                    {["lost", "found"].map(type => (

                        <button
                            key={type}
                            type="button"

                            className={
                                form.type === type
                                    ? "selectedType"
                                    : ""
                            }

                            onClick={() =>
                                updateField("type", type)
                            }
                        >

                            <span className={"pill " + type}>
                                {type}
                            </span>

                            <strong>
                                {
                                    type === "lost"
                                        ? "I lost something"
                                        : "I found something"
                                }
                            </strong>

                        </button>

                    ))}

                </div>


                <div className="fieldGrid">

                    <label>

                        Item name

                        <input
                            required
                            maxLength={100}
                            placeholder="Black water bottle"
                            value={form.title}
                            onChange={event =>
                                updateField(
                                    "title",
                                    event.target.value
                                )
                            }
                        />

                    </label>

                    <label>

                        Category

                        <select
                            value={form.category}
                            onChange={event =>
                                updateField(
                                    "category",
                                    event.target.value
                                )
                            }
                        >

                            {CATEGORIES.map(category => (

                                <option
                                    key={category}
                                    value={category}
                                >
                                    {category}
                                </option>

                            ))}

                        </select>

                    </label>

                    <label>

                        Location

                        <input
                            required
                            maxLength={120}
                            placeholder="University library"
                            value={form.location}
                            onChange={event =>
                                updateField(
                                    "location",
                                    event.target.value
                                )
                            }
                        />

                    </label>

                    <label>

                        Date

                        <input
                            type="date"
                            required
                            max={today()}
                            value={form.event_date}
                            onChange={event =>
                                updateField(
                                    "event_date",
                                    event.target.value
                                )
                            }
                        />

                    </label>

                </div>


                <label>

                    Description

                    <textarea
                        required
                        minLength={5}
                        maxLength={1000}
                        rows={4}
                        placeholder="Describe the item..."
                        value={form.description}
                        onChange={event =>
                            updateField(
                                "description",
                                event.target.value
                            )
                        }
                    />

                </label>


                <label>

                    Public contact information

                    <input
                        required
                        maxLength={160}
                        placeholder="Campus email or contact number"
                        value={form.contact}
                        onChange={event =>
                            updateField(
                                "contact",
                                event.target.value
                            )
                        }
                    />

                    <small>
                        Visible to everyone. Avoid sensitive information.
                    </small>

                </label>


                {/* Image upload */}

                <label className="upload">

                    <ImagePlus size={28} />

                    <strong>

                        {
                            photo
                                ? photo.name
                                : "Choose an item photo (optional)"
                        }

                    </strong>

                    <small>
                        JPG, PNG or WebP, maximum 8 MB
                    </small>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={event =>
                            setPhoto(
                                event.target.files[0] || null
                            )
                        }
                    />

                </label>

                {editing?.image_url && (

                    <label className="check">

                        <input
                            type="checkbox"
                            checked={removePhoto}
                            onChange={event =>
                                setRemovePhoto(event.target.checked)
                            }
                        />

                        Remove existing photo

                    </label>

                )}


                {error && (
                    <p className="error">{error}</p>
                )}


                <div className="formActions">

                    <button
                        type="button"
                        className="secondary"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="primary"
                        disabled={saving}
                    >

                        {
                            saving
                                ? "Saving..."
                                : editing
                                    ? "Save changes"
                                    : "Publish report"
                        }

                        <ArrowUpRight size={17} />

                    </button>

                </div>

            </form>

        </>

    );
}