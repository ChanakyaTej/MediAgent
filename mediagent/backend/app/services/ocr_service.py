import pdfplumber
import pytesseract
from PIL import Image

from app.core.logging import get_logger
from app.utils.file_utils import get_file_extension

logger = get_logger(__name__)


class OCRService:
    """Service for extracting text from PDF and image files."""

    IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".tiff", ".bmp"}
    PDF_EXTENSIONS = {".pdf"}

    def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from a PDF file.

        Uses pdfplumber for text extraction. Falls back to OCR (pytesseract)
        for pages that yield no text (e.g. scanned documents).
        """
        logger.info(f"Extracting text from PDF: {file_path}")
        all_text = []

        try:
            with pdfplumber.open(file_path) as pdf:
                for page_num, page in enumerate(pdf.pages, start=1):
                    text = page.extract_text()

                    if text and text.strip():
                        logger.debug(f"Page {page_num}: extracted text via pdfplumber ({len(text)} chars)")
                        all_text.append(text.strip())
                    else:
                        logger.info(f"Page {page_num}: no text found, falling back to OCR")
                        try:
                            page_image = page.to_image(resolution=300)
                            pil_image = page_image.original
                            ocr_text = pytesseract.image_to_string(pil_image)
                            if ocr_text and ocr_text.strip():
                                all_text.append(ocr_text.strip())
                                logger.debug(f"Page {page_num}: OCR extracted {len(ocr_text)} chars")
                            else:
                                logger.warning(f"Page {page_num}: OCR yielded no text")
                        except Exception as ocr_err:
                            logger.error(f"Page {page_num}: OCR fallback failed: {ocr_err}")

            combined = "\n\n".join(all_text)
            logger.info(f"PDF extraction complete: {len(combined)} total characters from {file_path}")
            return combined

        except Exception as e:
            logger.error(f"Failed to extract text from PDF {file_path}: {e}")
            raise RuntimeError(f"PDF text extraction failed: {e}") from e

    def extract_text_from_image(self, file_path: str) -> str:
        """Extract text from an image file using OCR (pytesseract)."""
        logger.info(f"Extracting text from image: {file_path}")

        try:
            image = Image.open(file_path)
            text = pytesseract.image_to_string(image)

            if text and text.strip():
                logger.info(f"Image OCR complete: {len(text)} characters extracted")
                return text.strip()
            else:
                logger.warning(f"Image OCR yielded no text for {file_path}")
                return ""

        except Exception as e:
            logger.error(f"Failed to extract text from image {file_path}: {e}")
            raise RuntimeError(f"Image text extraction failed: {e}") from e

    def extract_text(self, file_path: str) -> str:
        """Detect file type and route to the correct extraction method."""
        ext = get_file_extension(file_path)

        if ext in self.PDF_EXTENSIONS:
            return self.extract_text_from_pdf(file_path)
        elif ext in self.IMAGE_EXTENSIONS:
            return self.extract_text_from_image(file_path)
        else:
            raise ValueError(f"Unsupported file type: {ext}")
