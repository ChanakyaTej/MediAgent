import httpx
from typing import List, Dict, Any

from app.core.config import settings
from app.core.logging import get_logger
from app.schemas.chat import ChatMessage

logger = get_logger(__name__)

class ChatService:
    """Service for handling chat conversations with the LLM about a specific report."""

    def __init__(self) -> None:
        self.ollama_url = settings.OLLAMA_URL
        self.model = settings.OLLAMA_MODEL
        self.chat_endpoint = f"{self.ollama_url}/api/chat"
        self.timeout = 120.0

    async def chat_with_report(self, report_text: str, user_message: str, history: List[ChatMessage]) -> str:
        """Send a chat message to Ollama with the report text as context."""
        
        # Build the system prompt
        system_content = (
            "You are a helpful, professional medical AI assistant. "
            "You are helping a patient understand their medical report. "
            "Use the following medical report text to answer their questions accurately. "
            "Do not provide medical advice or diagnoses. Always advise them to consult a doctor for clinical decisions.\n\n"
            f"--- MEDICAL REPORT START ---\n{report_text}\n--- MEDICAL REPORT END ---\n"
        )

        messages = [{"role": "system", "content": system_content}]
        
        # Add history
        for msg in history:
            # Skip the initial assistant greeting if it's the exact hardcoded one from the frontend, 
            # or just include it. Including it is fine.
            messages.append({"role": msg.role, "content": msg.content})

        # Add the new user message
        messages.append({"role": "user", "content": user_message})

        payload = {
            "model": self.model,
            "messages": messages,
            "stream": False,
            "options": {
                "temperature": 0.4,
            }
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(self.chat_endpoint, json=payload)
                response.raise_for_status()

            result = response.json()
            reply = result.get("message", {}).get("content", "")
            return reply.strip()

        except httpx.ConnectError as e:
            logger.error(f"Cannot connect to Ollama at {self.ollama_url}: {e}")
            return "I'm sorry, but I cannot connect to the AI service right now. Please check if Ollama is running."
        except Exception as e:
            logger.error(f"Error during chat: {e}")
            return "I'm sorry, I encountered an error while trying to generate a response."
