import re
import math

from collections import Counter
from functools import lru_cache

import config


# Common words that do not help item searching
STOP_WORDS = set(
    """
    hi hello hey i my me a an the is are was were
    do did does has have had anyone someone any some
    it this that there please can could you tell
    find found lost missing report reported reports
    looking for of in on at to near with and or
    what where when item items thing things today yesterday
    """.split()
)


# Different words representing similar items
ALIASES = {
    "flask": "bottle",
    "thermos": "bottle",
    "tumbler": "bottle",
    "bottles": "bottle",
    "earphones": "headphones",
    "earbuds": "headphones",
    "airpods": "headphones",
    "headset": "headphones",
    "cellphone": "phone",
    "mobile": "phone",
    "smartphone": "phone",
    "purse": "wallet",
    "rucksack": "bag",
    "backpack": "bag",
    "keys": "key",
    "spectacles": "glasses",
    "eyeglasses": "glasses",
    "grey": "gray"
}


COLORS = set(
    """
    black white blue red green yellow orange
    pink purple brown gray silver gold
    """.split()
)


# Load embedding model once and reuse it
@lru_cache(maxsize=1)
def load_embedding_model():

    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2"
    )

    return model


# Clean and tokenize text
def tokenize(text):

    text = text.lower()

    words = re.findall(r"[a-z0-9]+", text)

    tokens = []

    for word in words:

        if word not in STOP_WORDS:
            normalized_word = ALIASES.get(word, word)
            tokens.append(normalized_word)

    return tokens


# Identify whether the user is searching for lost or found items
def detect_intent(query):

    query = query.lower()

    # User found something and is searching for its owner
    if re.search(
        r"\b(i|we)\s+(have\s+)?(found|picked up)\b"
        r"|\b(who|anyone|someone)\s+(has\s+)?lost\b"
        r"|\bwho owns\b",
        query
    ):
        return "lost"

    # User lost something and is searching for its finder
    if re.search(
        r"\b(lost|missing|found|find|looking for)\b",
        query
    ):
        return "found"

    return None


# Convert reports into searchable text
def report_to_text(report):

    return " ".join([
        report["title"],
        report["category"],
        report["description"],
        report["location"]
    ])


# Calculate semantic similarity
def calculate_semantic_scores(query, documents):

    if not config.USE_EMBEDDINGS:
        return None

    try:

        model = load_embedding_model()

        embeddings = model.encode(
            [query] + documents,
            normalize_embeddings=True
        )

        query_embedding = embeddings[0]

        document_embeddings = embeddings[1:]

        # Dot product of normalized vectors = cosine similarity
        scores = document_embeddings @ query_embedding

        return scores.tolist()

    except Exception as error:

        print("Semantic search unavailable:", error)

        return None


# Retrieve relevant reports
def retrieve(query, reports):

    target_type = detect_intent(query)

    # Only consider open reports of the correct type
    candidates = [
        report
        for report in reports
        if report["status"] == "open"
        and (
            target_type is None
            or report["type"] == target_type
        )
    ]

    query_words = set(tokenize(query))

    if not query_words or not candidates:

        return [], "keyword"

    documents = [
        report_to_text(report)
        for report in candidates
    ]

    # Calculate semantic similarity using MiniLM
    semantic_scores = calculate_semantic_scores(
        query,
        documents
    )

    # Calculate word frequency across reports
    word_counts = Counter(
        word
        for document in documents
        for word in set(tokenize(document))
    )

    ranked_reports = []

    for index, report in enumerate(candidates):

        document_words = set(
            tokenize(documents[index])
        )

        title_words = set(
            tokenize(
                report["title"] + " " + report["category"]
            )
        )

        common_words = query_words & document_words

        query_colors = query_words & COLORS

        item_words = query_words - COLORS

        # Reject reports with conflicting colors
        if (
            query_colors
            and document_words & COLORS
            and not query_colors & document_words
        ):
            continue

        # Require a meaningful keyword match without embeddings
        if semantic_scores is None:

            if not item_words & document_words:
                continue

        keyword_score = 0

        # Give more importance to specific words and title matches
        for word in common_words:

            weight = math.log(
                1 + len(documents)
                / (1 + word_counts[word])
            )

            if word in title_words:
                weight *= 2

            keyword_score += weight

        keyword_score /= max(1, len(query_words))

        # Combine semantic and keyword scores
        if semantic_scores is not None:

            similarity = semantic_scores[index]

            if (
                not item_words & document_words
                and similarity < 0.53
            ):
                continue

            final_score = (
                keyword_score
                + 0.7 * max(0, similarity)
            )

        else:

            final_score = keyword_score

        if final_score > 0.08:

            ranked_reports.append(
                (final_score, report)
            )

    # Sort reports from highest to lowest relevance
    ranked_reports.sort(
        key=lambda item: item[0],
        reverse=True
    )

    # Return the five most relevant reports
    matches = [
        report
        for score, report in ranked_reports[:5]
    ]

    retrieval_method = (
        "minilm-hybrid"
        if semantic_scores is not None
        else "keyword"
    )

    return matches, retrieval_method