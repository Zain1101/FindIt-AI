import uuid
import base64
import io

from datetime import datetime, timezone, date

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
    Response
)

from PIL import Image, ImageOps, UnidentifiedImageError

import database

from security import get_current_user
from schemas import StatusRequest


router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)


# Available item categories
CATEGORIES = [
    "Electronics",
    "Bottles & drinkware",
    "Bags",
    "Keys",
    "Documents",
    "Wallets",
    "Clothing",
    "Other"
]

Image.MAX_IMAGE_PIXELS = 20_000_000


# Remove image data from API responses
def report_view(report):

    result = {
        key: value
        for key, value in report.items()
        if key != "image_data"
    }

    if report.get("image_data"):
        result["image_url"] = (
            f"/reports/{report['id']}/image"
        )
    else:
        result["image_url"] = None

    return result


# Retrieve a report by ID
def get_report(report_id):

    report = database.store.get("reports", report_id)

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return report


# Ensure that the user owns the report
def check_report_owner(report_id, user):

    report = get_report(report_id)

    if report["owner_id"] != user["id"]:
        raise HTTPException(
            status_code=403,
            detail="You can only manage your own reports"
        )

    return report


# Validate report form fields
def get_report_fields(
    title: str = Form(...),
    description: str = Form(...),
    location: str = Form(...),
    category: str = Form(...),
    type: str = Form(...),
    event_date: str = Form(...),
    contact: str = Form(...)
):

    title = title.strip()
    description = description.strip()
    location = location.strip()
    contact = contact.strip()

    if not 2 <= len(title) <= 100:
        raise HTTPException(400, "Invalid item title")

    if not 5 <= len(description) <= 1000:
        raise HTTPException(400, "Invalid description")

    if not 2 <= len(location) <= 120:
        raise HTTPException(400, "Invalid location")

    if not 3 <= len(contact) <= 160:
        raise HTTPException(400, "Invalid contact information")

    if category not in CATEGORIES:
        raise HTTPException(400, "Invalid category")

    if type not in ["lost", "found"]:
        raise HTTPException(400, "Invalid report type")

    try:
        selected_date = date.fromisoformat(event_date)

    except ValueError:
        raise HTTPException(400, "Invalid date")

    if selected_date > date.today():
        raise HTTPException(400, "Date cannot be in the future")

    return {
        "title": title,
        "description": description,
        "location": location,
        "category": category,
        "type": type,
        "event_date": event_date,
        "contact": contact
    }


# Validate and compress uploaded images
async def encode_image(image):

    if not image or not image.filename:
        return None

    maximum_size = 8 * 1024 * 1024

    image_bytes = await image.read(maximum_size + 1)

    if len(image_bytes) > maximum_size:
        raise HTTPException(400, "Image must be under 8 MB")

    try:

        with Image.open(io.BytesIO(image_bytes)) as original:

            if original.format not in ["JPEG", "PNG", "WEBP"]:
                raise HTTPException(400, "Invalid image format")

            processed = ImageOps.exif_transpose(original)
            processed = processed.convert("RGB")

            processed.thumbnail((1100, 1100))

            buffer = io.BytesIO()

            processed.save(
                buffer,
                format="JPEG",
                quality=82,
                optimize=True
            )

            return base64.b64encode(
                buffer.getvalue()
            ).decode()

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError,
        ValueError
    ):
        raise HTTPException(400, "Invalid or oversized image")


# CREATE: Publish a report
@router.post("", status_code=201)
async def create_report(
    data: dict = Depends(get_report_fields),
    image: UploadFile | None = File(None),
    user=Depends(get_current_user)
):

    report = {
        **data,
        "id": str(uuid.uuid4()),
        "owner_id": user["id"],
        "reporter": user["name"],
        "status": "open",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "image_data": await encode_image(image)
    }

    database.store.insert("reports", report)

    return report_view(report)


# READ: Retrieve all public reports
@router.get("")
def list_reports(
    q: str = "",
    type: str = "",
    category: str = "",
    status: str = "open"
):

    reports = database.store.all("reports")

    results = []

    for report in reports:

        if type and report["type"] != type:
            continue

        if category and report["category"] != category:
            continue

        if status != "all" and report["status"] != status:
            continue

        searchable_text = " ".join([
            report["title"],
            report["description"],
            report["location"],
            report["category"]
        ]).lower()

        if not all(
            word in searchable_text
            for word in q.lower().split()
        ):
            continue

        results.append(report)

    results.sort(
        key=lambda report: report["created_at"],
        reverse=True
    )

    return [report_view(report) for report in results]


# READ: Retrieve the current user's reports
@router.get("/mine")
def my_reports(user=Depends(get_current_user)):

    reports = database.store.all("reports")

    my_items = [
        report
        for report in reports
        if report["owner_id"] == user["id"]
    ]

    my_items.sort(
        key=lambda report: report["created_at"],
        reverse=True
    )

    return [report_view(report) for report in my_items]


# READ: Retrieve a single report
@router.get("/{report_id}")
def report_details(report_id: str):

    report = get_report(report_id)

    return report_view(report)


# READ: Retrieve report image
@router.get("/{report_id}/image")
def get_image(report_id: str):

    report = get_report(report_id)

    if not report.get("image_data"):
        raise HTTPException(404, "Image not found")

    image_bytes = base64.b64decode(
        report["image_data"]
    )

    return Response(
        content=image_bytes,
        media_type="image/jpeg",
        headers={"X-Content-Type-Options": "nosniff"}
    )


# UPDATE: Edit a report
@router.put("/{report_id}")
async def edit_report(
    report_id: str,
    data: dict = Depends(get_report_fields),
    image: UploadFile | None = File(None),
    remove_image: bool = Form(False),
    user=Depends(get_current_user)
):

    report = check_report_owner(report_id, user)

    report.update(data)

    if remove_image:
        report["image_data"] = None

    if image and image.filename:
        report["image_data"] = await encode_image(image)

    database.store.update("reports", report)

    return report_view(report)


# UPDATE: Resolve or reopen a report
@router.patch("/{report_id}/status")
def change_status(
    report_id: str,
    data: StatusRequest,
    user=Depends(get_current_user)
):

    report = check_report_owner(report_id, user)

    report["status"] = data.status

    database.store.update("reports", report)

    return report_view(report)


# DELETE: Remove a report permanently
@router.delete("/{report_id}", status_code=204)
def delete_report(
    report_id: str,
    user=Depends(get_current_user)
):

    check_report_owner(report_id, user)

    database.store.delete("reports", report_id)

    return Response(status_code=204)