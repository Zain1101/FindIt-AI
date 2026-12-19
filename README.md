# FindIt AI — Intelligent Lost and Found Portal

**Course:** Web Engineering & AI  
**University:** Air University, Islamabad  
**Project Type:** AI-Powered Full-Stack Web Application

---

## 1. Project Overview

FindIt AI is an intelligent lost and found web application designed
to help university students and staff report, search, and recover
lost belongings.

The platform allows users to create accounts, publish lost and
found item reports, upload images, browse available reports, and
interact with an AI-powered chatbot using natural language.

Unlike traditional lost and found systems, FindIt AI combines
semantic search and Large Language Models (LLMs) to identify
potentially matching reports and provide context-based responses.

## 2. Problem Statement

Students frequently lose personal belongings such as water bottles,
wallets, keys, mobile phones, and university identification cards.

Traditional methods, such as announcements and messaging groups,
make it difficult to organize and search lost and found information.

FindIt AI addresses this problem by providing a centralized,
searchable, and intelligent platform that helps connect individuals
who have lost belongings with those who have found them.

## 3. Project Objectives

- Develop a responsive full-stack web application.
- Implement secure user registration and authentication.
- Provide CRUD operations for lost and found reports.
- Store user accounts and reports in MongoDB Atlas.
- Allow users to upload images of reported items.
- Implement natural language search using AI.
- Retrieve relevant reports using semantic and keyword matching.
- Generate context-grounded responses using a Large Language Model.
- Maintain a modular and scalable application architecture.

## 4. Core Features

### User Authentication

- User registration and login.
- Password hashing using PBKDF2.
- JWT-based authentication.
- Protected API endpoints.
- User-based authorization.
- Token expiration and client-side session management.

### Lost and Found Management

- Create lost item reports.
- Create found item reports.
- Upload item images.
- View public reports.
- Edit and delete personal reports.
- Mark recovered items as resolved.
- Reopen previously resolved reports.
- Filter reports by category, type, and status.

### AI-Powered Chatbot

- Natural language understanding.
- Lost and found intent detection.
- Semantic similarity matching.
- Keyword-based retrieval.
- Context-grounded response generation.
- Display of matching reports with images and details.
- Fallback search when the LLM is unavailable.

## 5. Technology Stack

| Technology | Purpose |
|---|---|
| React | Reusable UI components and state management |
| Next.js | Frontend application framework |
| CSS | Responsive design and styling |
| FastAPI | Backend development and REST APIs |
| MongoDB Atlas | Cloud database and persistent storage |
| PyMongo | Python interface for MongoDB |
| JWT | User authentication |
| PBKDF2 | Secure password hashing |
| Pydantic | API request validation |
| Sentence Transformers | Text embedding generation |
| MiniLM-L6-v2 | Semantic similarity matching |
| Groq API | LLM inference |
| Llama 3.3 70B | Natural language response generation |
| Pillow | Image validation and compression |
| GitHub | Source code version control |

## 6. System Architecture

The system follows a modular client-server architecture consisting
of three main layers:

1. Presentation Layer
2. Application Layer
3. Database and AI Layer

```mermaid
flowchart TD

    U[User] --> F[Next.js and React Frontend]

    F <-->|REST APIs| B[FastAPI Backend]

    B --> A[Authentication Module]
    B --> R[Report Management Module]
    B --> C[AI Chatbot Module]

    A <--> D[(MongoDB Atlas)]
    R <--> D

    D --> S[Hybrid Retrieval System]
    C --> S

    S --> E[MiniLM Embedding Model]
    E --> S

    S --> G[Groq - Llama 3.3 70B]
    G --> C

    C --> F
```

## 7. AI Pipeline

FindIt AI uses a Retrieval-Augmented Generation (RAG) approach.

Instead of relying only on the knowledge of a pretrained
language model, the chatbot retrieves relevant information
from the database before generating an answer.

```mermaid
flowchart TD

    A[User Question] --> B[Intent Detection]

    B --> C[Filter Open Lost or Found Reports]

    C --> D[Text Preprocessing]

    D --> E[MiniLM Embedding Generation]
    D --> F[Keyword Matching]

    E --> G[Hybrid Similarity Ranking]
    F --> G

    G --> H{Matching Reports?}

    H -->|Yes| I[Retrieve Top 5 Reports]
    H -->|No| J[No Matching Reports Response]

    I --> K[Construct Context and Prompt]

    K --> L[Groq Llama 3.3 70B]

    L --> M[Generate Grounded Answer]

    M --> N[Chatbot Response and Report Cards]
```

### Example Interaction

**User:**

> Hi, I lost my black water bottle. Did anyone find it?

**System Processing:**

1. Detects that the user is searching for a found item.
2. Retrieves currently open found-item reports.
3. Converts the query and report descriptions into embeddings.
4. Calculates semantic and keyword similarity.
5. Retrieves the most relevant reports.
6. Sends matching reports to the LLM as context.
7. Generates a response and displays matching report cards.

If no relevant report exists, the chatbot informs the user
instead of inventing information.

## 8. AI Models

### 8.1 MiniLM-L6-v2

**Model:** sentence-transformers/all-MiniLM-L6-v2

MiniLM is a pretrained sentence embedding model that converts
text into 384-dimensional numerical vectors.

These embeddings represent the semantic meaning of text and
allow the application to identify similarities between
different descriptions.

**Example:**

- Black water bottle
- Black drinking flask

Even though the wording is different, their semantic
representations can help identify a potential match.

MiniLM was selected because it is lightweight, efficient,
and suitable for CPU-based semantic search.

### 8.2 OpenAI GPT-OSS 120B

**Model:** openai/gpt-oss-120b

**Inference Provider:** Groq

GPT-OSS 120B is an open-weight Large Language Model developed
by OpenAI. It uses a Mixture-of-Experts (MoE) architecture with
120 billion total parameters.

In FindIt AI, the model receives the user's question along with
relevant lost and found reports retrieved from MongoDB.

It analyzes the supplied context and generates clear,
human-readable responses.

The model was selected for its reasoning capabilities,
natural language understanding, and the availability of
fast cloud-based inference through Groq.

The model is not trained or hosted locally. Inference is
performed through the Groq API.

### 8.3 Hybrid Retrieval

FindIt AI combines semantic similarity with weighted keyword
matching to improve item retrieval.

The ranking formula is:

Final Score = Keyword Score + 0.7 × Semantic Score

Semantic similarity is calculated using the cosine similarity
of normalized embeddings.

Additional filtering is performed using:

- Report type
- Report status
- Item color
- Item description
- Location

The five highest-ranking matching reports are returned
to the chatbot.

The ranking weights and thresholds are manually configured
rather than learned through model training.

## 9. Database Design

MongoDB Atlas is used as the primary cloud database.

The database is named `findit_ai` and contains two main
collections.

### Users Collection

| Field | Description |
|---|---|
| id | Unique user identifier |
| name | Full name of the user |
| email | Unique email address |
| password | Securely hashed password |

### Reports Collection

| Field | Description |
|---|---|
| id | Unique report identifier |
| owner_id | ID of the user who created the report |
| reporter | Name of the reporting user |
| title | Name of the item |
| description | Detailed item description |
| category | Item category |
| type | Lost or found |
| location | Location of the incident |
| event_date | Date of loss or discovery |
| contact | Public contact information |
| status | Open or resolved |
| image_data | Compressed Base64 image data |
| created_at | Report creation timestamp |

### Database Relationship

```mermaid
erDiagram

    USERS ||--o{ REPORTS : creates

    USERS {
        string id PK
        string name
        string email
        string password
    }

    REPORTS {
        string id PK
        string owner_id FK
        string title
        string description
        string category
        string type
        string location
        string status
    }
```

A single user can create multiple reports, while each report
belongs to one user.

## 10. Authentication and Security

The application uses JWT-based authentication to protect
restricted functionality.

When a user successfully logs in, the backend generates a
signed JWT access token.

The frontend stores the token in browser sessionStorage
and attaches it to protected API requests.

```mermaid
sequenceDiagram

    participant U as User
    participant F as React Frontend
    participant B as FastAPI Backend
    participant D as MongoDB

    U->>F: Enter credentials
    F->>B: Login request
    B->>D: Retrieve user
    D-->>B: User information
    B->>B: Verify hashed password
    B-->>F: JWT access token
    F->>F: Store token in sessionStorage
    F->>B: Protected API request with JWT
    B->>B: Validate token
    B-->>F: Authorized response
```

### Security Mechanisms

- Salted PBKDF2 password hashing.
- Signed JWT access tokens.
- Token expiration after eight hours.
- Input validation using Pydantic.
- Server-side ownership verification.
- Duplicate email prevention.
- Image type and size validation.
- Environment variables for sensitive credentials.
- Restricted CORS configuration.

The current implementation uses client-side sessionStorage.
Server-side session revocation and refresh tokens are planned
as future authentication enhancements.

## 11. REST API Endpoints

### Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register a user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/me | Retrieve authenticated user profile |

### Lost and Found APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /reports | Retrieve public reports |
| POST | /reports | Create a report |
| GET | /reports/mine | Retrieve personal reports |
| GET | /reports/{id} | Retrieve report details |
| PUT | /reports/{id} | Edit a report |
| DELETE | /reports/{id} | Delete a report |
| PATCH | /reports/{id}/status | Update report status |
| GET | /reports/{id}/image | Retrieve item image |

### AI and System APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /chat | Query the AI chatbot |
| GET | /health | Check backend configuration and status |

## 12. Frontend Architecture

The frontend is developed using Next.js and React.

The application uses reusable components to ensure separation
of concerns and maintainability.

### React Concepts Implemented

- Functional components.
- Props.
- React Hooks.
- useState.
- useEffect.
- useRef.
- Controlled forms.
- Event handling.
- Conditional rendering.
- List rendering using map().
- Data filtering using filter().
- Asynchronous API requests.
- Client-side state management.
- Component reusability.

The current frontend uses a single Next.js dashboard route
with component-based internal navigation.

## 13. Project Structure

```text
FindIt-AI/
│
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── storage.py
│   ├── schemas.py
│   ├── security.py
│   ├── search.py
│   ├── test_api.py
│   ├── seed_demo.py
│   ├── requirements.txt
│   ├── requirements-ai.txt
│   │
│   └── routes/
│       ├── __init__.py
│       ├── auth.py
│       ├── reports.py
│       └── chat.py
│
├── frontend/
│   ├── app/
│   │   ├── page.jsx
│   │   ├── layout.jsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── Header.jsx
│   │   ├── Modal.jsx
│   │   ├── AuthModal.jsx
│   │   ├── ItemCard.jsx
│   │   ├── BrowseReports.jsx
│   │   ├── ReportForm.jsx
│   │   ├── MyReports.jsx
│   │   ├── ReportDetails.jsx
│   │   └── Chatbot.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── utils/
│   │   └── reportUtils.js
│   │
│   ├── next.config.mjs
│   └── package.json
│
├── .gitignore
└── README.md
```

## 14. Testing and Results

The application was tested through automated backend tests,
manual AI integration testing, and frontend production
compilation.

| Test | Result |
|---|---|
| Registration and login | Passed |
| JWT authentication | Passed |
| Report CRUD and ownership | Passed |
| Image upload and validation | Passed |
| Chatbot retrieval | Passed |
| MongoDB Atlas connection | Passed |
| MiniLM embedding generation | Passed |
| Groq response generation | Passed |
| Next.js production build | Passed |

The automated backend test suite successfully completed
four test cases in 18.721 seconds.

All four automated tests passed.

The frontend production build also completed successfully.

These results demonstrate functional correctness for the tested
scenarios. They do not represent a measured AI retrieval
accuracy percentage or production scalability benchmark.

## 15. Limitations

- AI predictions represent potential matches rather than
  proof of ownership.
- The system depends on users submitting accurate reports.
- Groq inference requires an internet connection.
- Image similarity matching is not currently implemented.
- The current retrieval approach is designed for a relatively
  small report collection.
- Email notifications are not currently implemented.
- Advanced server-side session management is not yet implemented.

## 16. Future Enhancements

- Server-side session management.
- Refresh tokens and secure authentication cookies.
- Automatic lost and found matching notifications.
- Image-based similarity search.
- Real-time communication between users.
- Administrative moderation dashboard.
- Email verification and password recovery.
- Vector database indexing for larger datasets.
- Mobile application support.

## 17. Conclusion

FindIt AI demonstrates the integration of modern web engineering
technologies and artificial intelligence in solving a practical
university problem.

By combining React, Next.js, FastAPI, MongoDB Atlas, semantic
search, and Large Language Models, the application provides
an intelligent platform for managing lost and found belongings.

The project demonstrates full-stack development, REST API
design, database management, authentication, component-based
architecture, and Retrieval-Augmented Generation within a
single integrated application.