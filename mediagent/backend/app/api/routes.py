import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from typing import List

from app.database.session import get_db
from app.core.config import settings
from app.core.logging import get_logger
from app.schemas.report import (
    ReportResponse,
    ReportListItem,
    ReportAnalysis,
    UploadResponse,
)
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.report_service import ReportService
from app.services.chat_service import ChatService
from app.utils.file_utils import validate_file_type, get_file_extension

logger = get_logger(__name__)
router = APIRouter(prefix="/api", tags=["reports"])
report_service = ReportService()
chat_service = ChatService()


@router.post("/upload", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_report(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Upload a medical report file (PDF or image) for processing."""
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No filename provided.",
        )

    # Validate file type
    if not validate_file_type(file.filename, settings.ALLOWED_EXTENSIONS):
        ext = get_file_extension(file.filename)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type '{ext}' is not allowed. Accepted types: {settings.ALLOWED_EXTENSIONS}",
        )

    # Validate file size
    content = await file.read()
    file_size_mb = len(content) / (1024 * 1024)
    if file_size_mb > settings.MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size ({file_size_mb:.1f} MB) exceeds the maximum allowed size ({settings.MAX_FILE_SIZE_MB} MB).",
        )
    await file.seek(0)

    try:
        report = await report_service.save_report(db, file)
        return UploadResponse(
            id=report.id,
            message=f"Report '{file.filename}' uploaded and processed.",
            status=report.status,
        )
    except Exception as e:
        logger.error(f"Upload failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process the uploaded file: {str(e)}",
        )


@router.get("/reports", response_model=List[ReportListItem])
def list_reports(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    """List all uploaded reports with pagination."""
    reports = report_service.list_reports(db, skip=skip, limit=limit)
    return reports


@router.get("/report/{report_id}", response_model=ReportResponse)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
):
    """Get full details of a specific report including AI analysis."""
    report = report_service.get_report(db, report_id)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with id {report_id} not found.",
        )

    response_data = {
        "id": report.id,
        "filename": report.filename,
        "original_filename": report.original_filename,
        "upload_date": report.upload_date,
        "status": report.status,
        "file_size": report.file_size,
        "file_type": report.file_type,
        "extracted_text": report.extracted_text,
        "error_message": report.error_message,
        "ai_summary": None,
    }

    if report.ai_summary:
        try:
            parsed = json.loads(report.ai_summary)
            response_data["ai_summary"] = ReportAnalysis(**parsed)
        except (json.JSONDecodeError, Exception) as e:
            logger.warning(f"Failed to parse AI summary for report {report_id}: {e}")
            response_data["ai_summary"] = None

    return ReportResponse(**response_data)


@router.delete("/report/{report_id}", status_code=status.HTTP_200_OK)
def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
):
    """Delete a report and its associated file."""
    deleted = report_service.delete_report(db, report_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with id {report_id} not found.",
        )
    return {"message": f"Report {report_id} deleted successfully.", "id": report_id}


@router.post("/report/{report_id}/chat", response_model=ChatResponse)
async def chat_with_report(
    report_id: int,
    request: ChatRequest,
    db: Session = Depends(get_db),
):
    """Chat with the LLM about a specific report."""
    report = report_service.get_report(db, report_id)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Report with id {report_id} not found.",
        )
    
    if not report.extracted_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This report does not have any extracted text to analyze."
        )

    reply = await chat_service.chat_with_report(
        report_text=report.extracted_text,
        user_message=request.message,
        history=request.history
    )
    
    return ChatResponse(reply=reply)
