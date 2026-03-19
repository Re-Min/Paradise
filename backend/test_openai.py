#!/usr/bin/env python3
"""
Test OpenAI API connection
"""
from openai import OpenAI
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_openai_connection():
    """Test OpenAI API connection"""
    try:
        client = OpenAI(
            api_key=os.getenv('OPENAI_API_KEY'),
            base_url=os.getenv('OPENAI_BASE_URL', 'https://api.oaipro.com/v1')
        )

        print("🔄 Testing OpenAI API connection...")

        response = client.chat.completions.create(
            model=os.getenv('OPENAI_MODEL', 'gpt-5.2-2025-12-11'),
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful assistant."
                },
                {
                    "role": "user",
                    "content": "Say 'Hello from Paradise!' if you can read this."
                }
            ],
            max_tokens=50
        )

        message = response.choices[0].message.content
        print(f"✅ Connection successful!")
        print(f"📝 Response: {message}")
        print(f"🤖 Model: {response.model}")
        print(f"💰 Tokens used: {response.usage.total_tokens}")

        return True

    except Exception as e:
        print(f"❌ Connection failed: {str(e)}")
        return False

if __name__ == '__main__':
    test_openai_connection()
