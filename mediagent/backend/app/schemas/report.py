from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class AbnormalValue(BaseModel):
    """Represents a single abnormal value found in a medical report."""
    name: str
    value: str
    normal_range: str
    severity: str  # 'low', 'medium', 'high'
    interpretation: str


class ReportAnalysis(BaseModel):
    """Structured AI analysis of a medical report."""
    summary: str
    abnormal_values: List[AbnormalValue]
    explanation: str
    next_steps: List[str]


class ReportResponse(BaseModel):
    """Full report response including AI analysis."""
    id: int
    filename: str
    original_filename: str
    upload_date: datetime
    status: str
    file_size: Optional[int] = None
    file_type: Optional[str] = None
    extracted_text: Optional[str] = None
    ai_summary: Optional[ReportAnalysis] = None
    error_message: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class ReportListItem(BaseModel):
    """Lightweight report representation for list views."""
    id: int
    original_filename: str
    upload_date: datetime
    status: str
    file_type: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class UploadResponse(BaseModel):
    """Response returned after a successful file upload."""
    id: int
    message: str
    status: str
