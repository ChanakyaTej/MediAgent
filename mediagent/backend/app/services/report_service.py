import os
import json
from typing import List, Optional

from sqlalchemy.orm import Session
from fastapi import UploadFile

from app.core.config import settings
from app.core.logging import get_logger
from app.models.report import Report
from app.services.ocr_service import OCRService
from app.services.llm_service import LLMService
from app.utils.file_utils import generate_unique_filename, get_file_extension

logger = get_logger(__name__)


class ReportService:
    """Service for managing medical report lifecycle."""

    def __init__(self) -> None:
        self.ocr_service = OCRService()
        self.llm_service = LLMService()

    async def save_report(self, db: Session, file: UploadFile) -> Report:
        """Save an uploaded file and process it through OCR and AI analysis.

        Steps:
        1. Save the file to disk
        2. Create a DB record with status='pending'
        3. Set status='processing', run OCR, run LLM analysis
        4. Save results and set status='completed'
        On any error: set status='failed' with error_message
        """
        original_filename = file.filename or "unknown"
        unique_filename = generate_unique_filename(original_filename)
        file_extension = get_file_extension(original_filename)
        file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

        try:
            # Step 1: Save file to disk
            content = await file.read()
            file_size = len(content)

            with open(file_path, "wb") as f:
                f.write(content)

            logger.info(f"File saved: {unique_filename} ({file_size} bytes)")

            # Step 2: Create DB record
            report = Report(
                filename=unique_filename,
                original_filename=original_filename,
                status="pending",
                file_size=file_size,
                file_type=file_extension,
            )
            db.add(report)
            db.commit()
            db.refresh(report)
            logger.info(f"Report record created: id={report.id}")

        except Exception as e:
            logger.error(f"Failed to save report: {e}")
            if os.path.exists(file_path):
                os.remove(file_path)
            raise RuntimeError(f"Failed to save uploaded file: {e}") from e

        # Step 3 & 4: Process the report (OCR + LLM)
        try:
            report.status = "processing"
            db.commit()

            # Run OCR
            logger.info(f"Starting OCR for report {report.id}")
            extracted_text = self.ocr_service.extract_text(file_path)
            report.extracted_text = extracted_text
            db.commit()
            logger.info(f"OCR complete for report {report.id}: {len(extracted_text)} chars")

            # Run LLM analysis
            logger.info(f"Starting AI analysis for report {report.id}")
            analysis = await self.llm_service.analyze_medical_report(extracted_text)
            report.ai_summary = json.dumps(analysis, ensure_ascii=False)
            report.status = "completed"
            db.commit()
            logger.info(f"Report {report.id} processing completed successfully")

        except Exception as e:
            logger.error(f"Report {report.id} processing failed: {e}")
            report.status = "failed"
            report.error_message = str(e)
            db.commit()

        db.refresh(report)
        return report

    def get_report(self, db: Session, report_id: int) -> Optional[Report]:
        """Retrieve a single report by ID."""
        return db.query(Report).filter(Report.id == report_id).first()

    def list_reports(self, db: Session, skip: int = 0, limit: int = 50) -> List[Report]:
        """List reports with pagination, ordered by most recent first."""
        return (
            db.query(Report)
            .order_by(Report.upload_date.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def delete_report(self, db: Session, report_id: int) -> bool:
        """Delete a report's file and database record."""
        report = db.query(Report).filter(Report.id == report_id).first()
        if not report:
            return False

        file_path = os.path.join(settings.UPLOAD_DIR, report.filename)
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
                logger.info(f"Deleted file: {file_path}")
            except OSError as e:
                logger.warning(f"Could not delete file {file_path}: {e}")

        db.delete(report)
        db.commit()
        logger.info(f"Deleted report {report_id}")
        return True
