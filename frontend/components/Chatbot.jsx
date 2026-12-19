"use client";

import { useState, useEffect, useRef } from "react";

import ReactMarkdown from "react-markdown";

import {
    Sparkles,
    Send,
    ArrowUpRight
} from "lucide-react";

import { request } from "../services/api";

import { ItemImage } from "./ItemCard";

import { formatDate } from "../utils/reportUtils";


const initialMessage = {
    role: "assistant",
    answer: "Hi! I am FindIt AI. Tell me what you lost or found, including its color and location."
};


// Suggested questions
const suggestions = [
    "I lost my black water bottle",
    "Has anyone found a wallet?",
    "I found a set of keys. Who lost them?"
];


export default function Chatbot({
    health,
    onSelect,
    active
}) {

    const [messages, setMessages] = useState([
        initialMessage
    ]);

    const [input, setInput] = useState("");

    const [loading, setLoading] = useState(false);

    const bottomRef = useRef(null);


    // Scroll to the latest message
    useEffect(() => {

        if (active) {

            bottomRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });

        }

    }, [messages, loading, active]);


    // Send question to FastAPI
    async function sendMessage(message = input) {

        message = message.trim();

        if (message.length < 2 || loading) {
            return;
        }

        // Add user's message
        setMessages(previous => [
            ...previous,
            {
                role: "user",
                answer: message
            }
        ]);

        setInput("");
        setLoading(true);

        try {

            const response = await request("/chat", {

                method: "POST",

                body: JSON.stringify({
                    message: message
                })

            });

            // Add chatbot response
            setMessages(previous => [
                ...previous,
                {
                    role: "assistant",
                    ...response
                }
            ]);

        } catch {

            setMessages(previous => [
                ...previous,
                {
                    role: "assistant",
                    answer: "Unable to connect to the chatbot. Please try again."
                }
            ]);

        } finally {

            setLoading(false);

        }
    }


    function handleSubmit(event) {

        event.preventDefault();

        sendMessage();

    }


    return (

        <>

            <div className="pageHeading">

                <h1>AI assistant</h1>

                <p>
                    Search lost and found reports using natural language.
                </p>

            </div>

            <div className="chatPanel">

                {/* Chatbot header */}

                <div className="chatHeader">

                    <span className="chatAvatar">
                        <Sparkles size={23} />
                    </span>

                    <div>

                        <h3>FindIt AI</h3>

                        <small>
                            Searches real, open reports
                        </small>

                    </div>

                    <span className="chatStatus">

                        <i />

                        {
                            health?.groq_configured
                                ? "Groq configured"
                                : "Search mode"
                        }

                    </span>

                </div>


                {/* Chat messages */}

                <div className="messages">

                    {messages.map((message, index) => (

                        <div
                            key={index}
                            className={
                                "message " + message.role
                            }
                        >

                            {message.role === "assistant" && (

                                <span className="miniBot">
                                    <Sparkles size={15} />
                                </span>

                            )}

                            <div className="messageContent">

                                {/* Proper Markdown formatting */}

                                <div
                                    className={
                                        message.role === "assistant"
                                            ? "bubble markdown"
                                            : "bubble"
                                    }
                                >

                                    {message.role === "assistant" ? (

                                        <ReactMarkdown
                                            components={{
                                                a: ({ children }) => (
                                                    <span>{children}</span>
                                                )
                                            }}
                                        >
                                            {message.answer}
                                        </ReactMarkdown>

                                    ) : (

                                        message.answer

                                    )}

                                </div>


                                {/* Matching report cards */}

                                {message.matches?.map(report => (

                                    <button
                                        className="chatMatch"
                                        key={report.id}
                                        onClick={() => onSelect(report)}
                                    >

                                        <ItemImage item={report} />

                                        <div>

                                            <strong>
                                                {report.title}
                                            </strong>

                                            <small>

                                                {report.location}
                                                {" · "}
                                                {formatDate(report.event_date)}

                                            </small>

                                            <span>

                                                View report

                                                <ArrowUpRight size={12} />

                                            </span>

                                        </div>

                                    </button>

                                ))}


                                {/* Display retrieval method */}

                                {message.mode && (

                                    <small className="mode">

                                        {
                                            message.mode === "groq"
                                                ? "Groq + retrieved reports"
                                                : message.mode === "retrieval-fallback"
                                                    ? "Groq unavailable · search results shown"
                                                    : "Database search"
                                        }

                                        {" · "}

                                        {
                                            message.retrieval === "minilm-hybrid"
                                                ? "MiniLM hybrid"
                                                : "Keyword matching"
                                        }

                                    </small>

                                )}

                            </div>

                        </div>

                    ))}

                    {loading && (

                        <div className="bubble thinking">
                            Searching reports...
                        </div>

                    )}

                    <div ref={bottomRef} />

                </div>


                {/* Suggested questions */}

                {messages.length === 1 && (

                    <div className="suggestions">

                        {suggestions.map(question => (

                            <button
                                key={question}
                                onClick={() => sendMessage(question)}
                            >
                                {question}
                            </button>

                        ))}

                    </div>

                )}


                {/* Message input */}

                <form
                    className="chatInput"
                    onSubmit={handleSubmit}
                >

                    <input
                        value={input}
                        maxLength={500}
                        aria-label="Chat message"
                        placeholder="Tell me what you're looking for..."
                        onChange={event =>
                            setInput(event.target.value)
                        }
                    />

                    <button
                        type="submit"
                        className="primary"
                        aria-label="Send"
                        disabled={
                            loading || input.trim().length < 2
                        }
                    >
                        <Send size={19} />
                    </button>

                </form>

                <p className="chatDisclaimer">

                    Potential matches are not proof of ownership.
                    Verify details before returning an item.

                </p>

            </div>

        </>

    );
}