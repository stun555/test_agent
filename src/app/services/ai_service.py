from openai import OpenAI
from typing import List, Dict, Any
from .llm_config import llm_config


class AIService:
    def __init__(self):
        self.client = OpenAI(
            api_key=llm_config.api_key,
            base_url=llm_config.api_base
        )
        self.model = llm_config.model
        self.temperature = llm_config.temperature
        self.max_tokens = llm_config.max_tokens

    def chat(self, messages: List[Dict[str, Any]], temperature: float = None, max_tokens: int = None) -> str:
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=temperature if temperature is not None else self.temperature,
            max_tokens=max_tokens if max_tokens is not None else self.max_tokens
        )
        return response.choices[0].message.content

    def reload_config(self):
        self.client = OpenAI(
            api_key=llm_config.api_key,
            base_url=llm_config.api_base
        )
        self.model = llm_config.model
        self.temperature = llm_config.temperature
        self.max_tokens = llm_config.max_tokens


ai_service = AIService()
