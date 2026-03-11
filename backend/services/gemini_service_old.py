import json
import logging
from typing import Dict, Any, Optional
import google.generativeai as genai
from pydantic_settings import BaseSettings

class GeminiService:
    def __init__(self):
        # Configure Gemini API
        try:
            genai.configure(api_key=self._get_api_key())
            self.model = genai.GenerativeModel('gemini-1.5-flash')
            self.logger = logging.getLogger(__name__)
        except Exception as e:
            self.logger.error(f"Failed to initialize Gemini API: {str(e)}")
            self.model = None
    
    def _get_api_key(self) -> str:
        """Get Gemini API key from environment variables."""
        try:
            from database import settings
            api_key = settings.GEMINI_API_KEY if hasattr(settings, 'GEMINI_API_KEY') else None
            if not api_key:
                raise ValueError("GEMINI_API_KEY not found in environment variables")
            return api_key
        except Exception as e:
            raise ValueError(f"Failed to get Gemini API key: {str(e)}")
    
    def generate_ai_response(self, prompt: str, temperature: float = 0.7) -> Optional[str]:
        """
        Generate AI response using Gemini API.
        
        Args:
            prompt: The prompt to send to Gemini
            temperature: Temperature for response generation (0.0 to 1.0)
            
        Returns:
            Generated text response or None if error occurs
        """
        if not self.model:
            self.logger.error("Gemini model not initialized")
            return None
        
        try:
            # Configure generation parameters
            generation_config = genai.types.GenerationConfig(
                temperature=temperature,
                top_p=0.8,
                top_k=64,
                max_output_tokens=8192,
            )
            
            # Generate response
            response = self.model.generate_content(
                prompt,
                generation_config=generation_config
            )
            
            if response and response.text:
                return response.text.strip()
            else:
                self.logger.warning("Empty response from Gemini")
                return None
                
        except Exception as e:
            self.logger.error(f"Error generating AI response: {str(e)}")
            return None
    
    def generate_structured_response(self, prompt: str, schema: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Generate structured JSON response from Gemini.
        
        Args:
            prompt: The prompt to send to Gemini
            schema: Expected JSON structure
            
        Returns:
            Structured response as dictionary or None if error occurs
        """
        # Add JSON formatting instructions to prompt
        json_prompt = f"""
{prompt}

Please respond with a valid JSON object that follows this structure:
{json.dumps(schema, indent=2)}

Ensure your response is valid JSON that can be parsed directly.
"""
        
        response_text = self.generate_ai_response(json_prompt, temperature=0.3)
        
        if not response_text:
            return None
        
        try:
            # Try to parse JSON response
            # Clean up response if it contains markdown code blocks
            clean_response = response_text.replace("```json", "").replace("```", "").strip()
            return json.loads(clean_response)
        except json.JSONDecodeError as e:
            self.logger.error(f"Failed to parse JSON response: {str(e)}")
            # Try to extract JSON from the response
            try:
                import re
                json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
                if json_match:
                    return json.loads(json_match.group(0))
            except:
                pass
            return None
    
    def is_available(self) -> bool:
        """Check if Gemini API is available and configured."""
        return self.model is not None
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the Gemini model."""
        return {
            "model_name": "gemini-1.5-flash",
            "available": self.is_available(),
            "api_configured": bool(self._get_api_key() if hasattr(self, '_get_api_key') else False)
        }

# Global instance
gemini_service = GeminiService()

# Helper function for easy access
def generate_ai_response(prompt: str, temperature: float = 0.7) -> Optional[str]:
    """
    Helper function to generate AI response using Gemini.
    
    Args:
        prompt: The prompt to send to Gemini
        temperature: Temperature for response generation
        
    Returns:
        Generated text response or None if error occurs
    """
    return gemini_service.generate_ai_response(prompt, temperature)

def generate_structured_response(prompt: str, schema: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Helper function to generate structured JSON response from Gemini.
    
    Args:
        prompt: The prompt to send to Gemini
        schema: Expected JSON structure
        
    Returns:
        Structured response as dictionary or None if error occurs
    """
    return gemini_service.generate_structured_response(prompt, schema)
