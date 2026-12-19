from config import BASE_DIR, MONGODB_URI, MONGODB_DB
from storage import MongoStore, SQLiteStore


# Connect to MongoDB Atlas
if MONGODB_URI:

    store = MongoStore(
        MONGODB_URI,
        MONGODB_DB
    )

# Local database fallback
else:

    store = SQLiteStore(
        BASE_DIR / "findit.sqlite3"
    )