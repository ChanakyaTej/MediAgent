import os
import uuid
from typing import List


def generate_unique_filename(original: str) -> str:
    """Generate a unique filename by prefixing a UUID to the original name."""
    unique_prefix = uuid.uuid4().hex[:12]
    return f"{unique_prefix}_{original}"


def get_file_extension(filename: str) -> str:
    """Extract the file extension (lowercased) from a filename."""
    _, ext = os.path.splitext(filename)
    return ext.lower()


def validate_file_type(filename: str, allowed: List[str]) -> bool:
    """Check if the file extension is in the allowed list."""
    ext = get_file_extension(filename)
    return ext in allowed


def get_file_size_mb(file_path: str) -> float:
    """Get the file size in megabytes."""
    size_bytes = os.path.getsize(file_path)
    return round(size_bytes / (1024 * 1024), 2)
