import sys
import os
import io

# Ensure the backend root is on the path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health_check():
    """Test that the root health check endpoint returns healthy status."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["name"] == "MediAgent API"


def test_list_reports_empty():
    """Test listing reports when no reports have been uploaded."""
    response = client.get("/api/reports")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)


def test_upload_invalid_file_type():
    """Test that uploading a file with an invalid extension is rejected."""
    file_content = b"This is a test file with invalid extension."
    response = client.post(
        "/api/upload",
        files={"file": ("test_file.txt", io.BytesIO(file_content), "text/plain")},
    )
    assert response.status_code == 400
    data = response.json()
    assert "not allowed" in data["detail"].lower() or "File type" in data["detail"]


def test_get_nonexistent_report():
    """Test that requesting a non-existent report returns 404."""
    response = client.get("/api/report/99999")
    assert response.status_code == 404
    data = response.json()
    assert "not found" in data["detail"].lower()
