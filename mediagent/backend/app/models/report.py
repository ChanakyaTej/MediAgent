from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime

from app.database.base import Base


class Report(Base):
    """SQLAlchemy model representing a medical report."""
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    upload_date = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    extracted_text = Column(Text, nullable=True)
    ai_summary = Column(Text, nullable=True)
    status = Column(String(50), default="pending", nullable=False)
    file_size = Column(Integer, nullable=True)
    file_type = Column(String(50), nullable=True)
    error_message = Column(Text, nullable=True)

    def __repr__(self) -> str:
        return f"<Report(id={self.id}, filename='{self.original_filename}', status='{self.status}')>"
