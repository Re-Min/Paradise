from typing import List, Dict, Any, Optional
from openai import OpenAI
from app.core.config import settings
import json

class AnalyzerAgent:
    """Agent for analyzing scraped data using OpenAI"""

    def __init__(self):
        self.client = OpenAI(
            api_key=settings.OPENAI_API_KEY,
            base_url=settings.OPENAI_BASE_URL
        )

    def analyze(
        self,
        current_data: List[Dict[str, Any]],
        previous_data: Optional[List[Dict[str, Any]]] = None,
        keywords: List[str] = None
    ) -> Dict[str, Any]:
        """Analyze current data and compare with previous if available"""

        # Prepare the prompt
        prompt = self._build_analysis_prompt(current_data, previous_data, keywords)

        # Call OpenAI API
        try:
            response = self.client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert research analyst specializing in trend analysis and data interpretation. Always respond with valid JSON."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.7,
                max_completion_tokens=4096
            )

            # Parse response
            response_text = response.choices[0].message.content

            try:
                # Parse as JSON
                analysis = json.loads(response_text)
            except json.JSONDecodeError:
                # If not JSON, structure it
                analysis = {
                    "summary": response_text,
                    "trends": [],
                    "key_events": [],
                    "sentiment_score": 0.5,
                    "changes": {}
                }

            return analysis

        except Exception as e:
            print(f"Error calling OpenAI API: {str(e)}")
            return {
                "summary": f"Analysis failed: {str(e)}",
                "trends": [],
                "key_events": [],
                "sentiment_score": 0.5,
                "changes": {}
            }

    def _build_analysis_prompt(
        self,
        current_data: List[Dict[str, Any]],
        previous_data: Optional[List[Dict[str, Any]]],
        keywords: List[str]
    ) -> str:
        """Build the analysis prompt for OpenAI"""

        prompt = f"""You are an expert research analyst. Analyze the following data collected from multiple platforms about these keywords: {', '.join(keywords)}

Current Data:
{json.dumps(current_data, indent=2)}
"""

        if previous_data:
            prompt += f"""

Previous Data (for comparison):
{json.dumps(previous_data, indent=2)}
"""

        prompt += """

Please provide a comprehensive analysis in JSON format with the following structure:
{
  "summary": "A concise summary of the current state and trends (2-3 paragraphs)",
  "trends": [
    {
      "trend": "Description of the trend",
      "direction": "up/down/stable",
      "confidence": "high/medium/low",
      "evidence": "Supporting evidence"
    }
  ],
  "key_events": [
    {
      "event": "Description of significant event",
      "platform": "Platform where it occurred",
      "impact": "high/medium/low",
      "timestamp": "When it happened"
    }
  ],
  "sentiment_score": 0.0-1.0,
  "changes": {
    "description": "What changed since last analysis",
    "metrics": {
      "github_activity": "change description",
      "reddit_engagement": "change description",
      "overall_interest": "change description"
    }
  }
}

Focus on:
1. Identifying emerging trends and patterns
2. Detecting significant changes from previous data
3. Highlighting important events or discussions
4. Assessing overall sentiment and momentum
5. Providing actionable insights

IMPORTANT: Respond ONLY with valid JSON. Do not include any text before or after the JSON object.
"""

        return prompt
