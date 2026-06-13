import json
import re
import httpx
from typing import Dict, Any

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = (
    "You are a medical report analyzer. Analyze the following medical report "
    "and provide a patient-friendly explanation. Return your response as valid "
    "JSON only, no markdown, no code fences. The JSON must have exactly these keys: "
    '"summary" (string), "abnormal_values" (array of objects with keys: '
    '"name", "value", "normal_range", "severity" which is one of "low"/"medium"/"high", '
    '"interpretation"), "explanation" (string), "next_steps" (array of strings).'
)

FALLBACK_RESPONSE: Dict[str, Any] = {
    "summary": "AI analysis is currently unavailable.",
    "abnormal_values": [],
    "explanation": "The AI analysis service could not be reached. Please try again later or consult a healthcare professional for report interpretation.",
    "next_steps": [
        "Retry the analysis when the AI service is available.",
        "Consult your healthcare provider for a professional interpretation.",
    ],
}


class LLMService:
    """Service for analyzing medical reports using a local Ollama LLM."""

    def __init__(self) -> None:
        self.ollama_url = settings.OLLAMA_URL
        self.model = settings.OLLAMA_MODEL
        self.generate_endpoint = f"{self.ollama_url}/api/generate"
        self.timeout = 300.0
        self.max_retries = 2

    def _parse_llm_json(self, raw_text: str) -> Dict[str, Any]:
        """Parse JSON from LLM response, handling common formatting issues."""
        cleaned = raw_text.strip()

        # Remove markdown code fences if present
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

        # Try to find JSON object in the text
        json_match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if json_match:
            cleaned = json_match.group(0)

        try:
            parsed = json.loads(cleaned)
            return parsed
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse LLM JSON response: {e}")
            logger.debug(f"Raw response: {raw_text[:500]}")
            raise

    async def analyze_medical_report(self, text: str) -> Dict[str, Any]:
        """Send medical report text to Ollama for AI analysis.

        Includes retry logic (up to 2 retries) and fallback response
        if the LLM service is unavailable.
        """
        if not text or not text.strip():
            logger.warning("Empty text provided for analysis")
            return {
                **FALLBACK_RESPONSE,
                "summary": "No text was extracted from the document for analysis.",
            }

        prompt = f"{SYSTEM_PROMPT}\n\nMedical Report:\n{text}"

        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.3,
                "num_predict": 512,
            },
        }

        last_error = None
        for attempt in range(1, self.max_retries + 2):  # 1 initial + 2 retries
            try:
                logger.info(f"LLM analysis attempt {attempt}/{self.max_retries + 1}")

                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.post(self.generate_endpoint, json=payload)
                    response.raise_for_status()

                result = response.json()
                raw_response = result.get("response", "")

                if not raw_response.strip():
                    raise ValueError("Empty response from LLM")

                parsed = self._parse_llm_json(raw_response)

                # Validate required keys
                required_keys = {"summary", "abnormal_values", "explanation", "next_steps"}
                if not required_keys.issubset(parsed.keys()):
                    missing = required_keys - set(parsed.keys())
                    raise ValueError(f"Missing keys in LLM response: {missing}")

                logger.info("LLM analysis completed successfully")
                return parsed

            except httpx.ConnectError as e:
                last_error = e
                logger.error(f"Cannot connect to Ollama at {self.ollama_url}: {e}")
                break  # No point retrying connection errors

            except (httpx.HTTPStatusError, httpx.TimeoutException) as e:
                last_error = e
                logger.warning(f"LLM attempt {attempt} failed: {e}")

            except (json.JSONDecodeError, ValueError) as e:
                last_error = e
                logger.warning(f"LLM attempt {attempt} - response parsing failed: {e}")

            except Exception as e:
                last_error = e
                logger.error(f"LLM attempt {attempt} - unexpected error: {e}")

        logger.error(f"All LLM attempts failed. Last error: {last_error}")
        return {**FALLBACK_RESPONSE}
