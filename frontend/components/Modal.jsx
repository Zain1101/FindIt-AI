import { X } from "lucide-react";


export default function Modal({
    title,
    children,
    onClose
}) {

    return (

        <div
            className="overlay"

            onMouseDown={(event) => {

                if (event.target === event.currentTarget) {
                    onClose();
                }

            }}
        >

            <section
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-label={title}
            >

                <div className="modalHeader">

                    <h2>{title}</h2>

                    <button
                        className="iconButton"
                        aria-label="Close"
                        onClick={onClose}
                    >

                        <X />

                    </button>

                </div>

                {children}

            </section>

        </div>

    );
}