from abc import ABC, abstractmethod
from typing import List, Dict, Any
import httpx
from bs4 import BeautifulSoup
from datetime import datetime

class BaseScraper(ABC):
    """Base class for all platform scrapers"""

    def __init__(self, keywords: List[str]):
        self.keywords = keywords

    @abstractmethod
    async def scrape(self) -> List[Dict[str, Any]]:
        """Scrape data from the platform"""
        pass

class TwitterScraper(BaseScraper):
    """Scraper for Twitter/X"""

    async def scrape(self) -> List[Dict[str, Any]]:
        # Note: In production, use Twitter API or nitter instances
        results = []
        for keyword in self.keywords:
            results.append({
                "platform": "twitter",
                "keyword": keyword,
                "timestamp": datetime.utcnow().isoformat(),
                "data": f"Twitter data for {keyword}",
                "note": "Requires Twitter API integration"
            })
        return results

class GitHubScraper(BaseScraper):
    """Scraper for GitHub"""

    async def scrape(self) -> List[Dict[str, Any]]:
        results = []
        async with httpx.AsyncClient() as client:
            for keyword in self.keywords:
                try:
                    # Search repositories
                    response = await client.get(
                        f"https://api.github.com/search/repositories",
                        params={"q": keyword, "sort": "updated", "per_page": 10},
                        headers={"Accept": "application/vnd.github.v3+json"}
                    )
                    if response.status_code == 200:
                        data = response.json()
                        results.append({
                            "platform": "github",
                            "keyword": keyword,
                            "timestamp": datetime.utcnow().isoformat(),
                            "total_count": data.get("total_count", 0),
                            "repositories": [
                                {
                                    "name": repo["full_name"],
                                    "stars": repo["stargazers_count"],
                                    "description": repo["description"],
                                    "updated_at": repo["updated_at"]
                                }
                                for repo in data.get("items", [])[:5]
                            ]
                        })
                except Exception as e:
                    results.append({
                        "platform": "github",
                        "keyword": keyword,
                        "error": str(e)
                    })
        return results

class RedditScraper(BaseScraper):
    """Scraper for Reddit"""

    async def scrape(self) -> List[Dict[str, Any]]:
        results = []
        async with httpx.AsyncClient() as client:
            for keyword in self.keywords:
                try:
                    # Use Reddit JSON API
                    response = await client.get(
                        f"https://www.reddit.com/search.json",
                        params={"q": keyword, "sort": "new", "limit": 10},
                        headers={"User-Agent": "Mozilla/5.0 (compatible; ParadiseResearch/1.0)"},
                        follow_redirects=True
                    )
                    if response.status_code == 200:
                        data = response.json()
                        posts = data.get("data", {}).get("children", [])
                        results.append({
                            "platform": "reddit",
                            "keyword": keyword,
                            "timestamp": datetime.utcnow().isoformat(),
                            "posts": [
                                {
                                    "title": post["data"]["title"],
                                    "subreddit": post["data"]["subreddit"],
                                    "score": post["data"]["score"],
                                    "num_comments": post["data"]["num_comments"],
                                    "url": post["data"]["url"]
                                }
                                for post in posts[:5]
                            ]
                        })
                except Exception as e:
                    results.append({
                        "platform": "reddit",
                        "keyword": keyword,
                        "error": str(e)
                    })
        return results

class HackerNewsScraper(BaseScraper):
    """Scraper for HackerNews"""

    async def scrape(self) -> List[Dict[str, Any]]:
        results = []
        async with httpx.AsyncClient() as client:
            for keyword in self.keywords:
                try:
                    # Use Algolia HN Search API
                    response = await client.get(
                        "https://hn.algolia.com/api/v1/search",
                        params={"query": keyword, "tags": "story", "hitsPerPage": 10}
                    )
                    if response.status_code == 200:
                        data = response.json()
                        results.append({
                            "platform": "hackernews",
                            "keyword": keyword,
                            "timestamp": datetime.utcnow().isoformat(),
                            "stories": [
                                {
                                    "title": hit["title"],
                                    "points": hit.get("points", 0),
                                    "num_comments": hit.get("num_comments", 0),
                                    "url": hit.get("url", ""),
                                    "created_at": hit["created_at"]
                                }
                                for hit in data.get("hits", [])[:5]
                            ]
                        })
                except Exception as e:
                    results.append({
                        "platform": "hackernews",
                        "keyword": keyword,
                        "error": str(e)
                    })
        return results

SCRAPER_MAP = {
    "twitter": TwitterScraper,
    "github": GitHubScraper,
    "reddit": RedditScraper,
    "hackernews": HackerNewsScraper,
}

async def scrape_platforms(platforms: List[str], keywords: List[str]) -> List[Dict[str, Any]]:
    """Scrape data from multiple platforms"""
    all_results = []

    for platform in platforms:
        scraper_class = SCRAPER_MAP.get(platform.lower())
        if scraper_class:
            scraper = scraper_class(keywords)
            results = await scraper.scrape()
            all_results.extend(results)

    return all_results
