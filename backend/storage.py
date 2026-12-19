import json
import sqlite3

from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError


# ==========================================
# MongoDB Storage
# ==========================================

class MongoStore:

    mode = "mongodb"

    def __init__(self, uri, database_name):

        self.client = MongoClient(
            uri,
            serverSelectionTimeoutMS=8000
        )

        # Verify database connection
        self.client.admin.command("ping")

        self.db = self.client[database_name]

        # Create unique indexes
        self.db.users.create_index(
            "email",
            unique=True
        )

        self.db.users.create_index(
            "id",
            unique=True
        )

        self.db.reports.create_index(
            "id",
            unique=True
        )

    # Create a new document
    def insert(self, collection, document):

        try:

            self.db[collection].insert_one(
                dict(document)
            )

        except DuplicateKeyError:

            raise ValueError("Duplicate document")

    # Retrieve one document by ID
    def get(self, collection, document_id):

        return self.db[collection].find_one(
            {"id": document_id},
            {"_id": 0}
        )

    # Retrieve all documents
    def all(self, collection):

        return list(
            self.db[collection].find(
                {},
                {"_id": 0}
            )
        )

    # Find a user by email
    def by_email(self, email):

        return self.db.users.find_one(
            {"email": email},
            {"_id": 0}
        )

    # Update an existing document
    def update(self, collection, document):

        self.db[collection].replace_one(
            {"id": document["id"]},
            dict(document)
        )

    # Delete a document
    def delete(self, collection, document_id):

        self.db[collection].delete_one(
            {"id": document_id}
        )


# ==========================================
# SQLite Storage (Local Development)
# ==========================================

class SQLiteStore:

    mode = "sqlite-demo"

    def __init__(self, database_path):

        self.path = database_path

        with sqlite3.connect(self.path) as connection:

            connection.execute("""
                CREATE TABLE IF NOT EXISTS documents (
                    collection TEXT,
                    id TEXT,
                    body TEXT NOT NULL,
                    PRIMARY KEY (collection, id)
                )
            """)

            connection.execute("""
                CREATE UNIQUE INDEX IF NOT EXISTS unique_email
                ON documents(json_extract(body, '$.email'))
                WHERE collection = 'users'
            """)

    # Create a document
    def insert(self, collection, document):

        try:

            with sqlite3.connect(self.path) as connection:

                connection.execute(
                    "INSERT INTO documents VALUES (?, ?, ?)",
                    (
                        collection,
                        document["id"],
                        json.dumps(document)
                    )
                )

        except sqlite3.IntegrityError:

            raise ValueError("Duplicate document")

    # Retrieve a single document
    def get(self, collection, document_id):

        with sqlite3.connect(self.path) as connection:

            result = connection.execute(
                """
                SELECT body FROM documents
                WHERE collection = ? AND id = ?
                """,
                (collection, document_id)
            ).fetchone()

        return json.loads(result[0]) if result else None

    # Retrieve all documents in a collection
    def all(self, collection):

        with sqlite3.connect(self.path) as connection:

            results = connection.execute(
                """
                SELECT body FROM documents
                WHERE collection = ?
                """,
                (collection,)
            ).fetchall()

        return [
            json.loads(row[0])
            for row in results
        ]

    # Find user by email
    def by_email(self, email):

        users = self.all("users")

        for user in users:

            if user["email"] == email:
                return user

        return None

    # Update a document
    def update(self, collection, document):

        with sqlite3.connect(self.path) as connection:

            connection.execute(
                """
                UPDATE documents
                SET body = ?
                WHERE collection = ? AND id = ?
                """,
                (
                    json.dumps(document),
                    collection,
                    document["id"]
                )
            )

    # Delete a document
    def delete(self, collection, document_id):

        with sqlite3.connect(self.path) as connection:

            connection.execute(
                """
                DELETE FROM documents
                WHERE collection = ? AND id = ?
                """,
                (collection, document_id)
            )