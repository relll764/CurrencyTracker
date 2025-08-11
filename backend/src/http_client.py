from aiohttp import ClientSession


class HTTPClient1:
    def __init__(self, base_url: str, api_key: str):
        self._session = ClientSession(
            base_url=base_url,
            headers={
                'X-CMC_PRO_API_KEY': api_key
            }
        )

class CMCHTTPClient(HTTPClient1):
    async def get_listings(self):
        async with self._session.get("/v1/cryptocurrency/listings/latest",
            params={"limit": 300}) as resp:
            result = await resp.json()
            return result["data"]

    async def get_currency(self, currency_id: int):
        async with self._session.get(
            "/v2/cryptocurrency/quotes/latest",
            params={"id": currency_id}
        ) as resp:
            result = await resp.json()
            return result["data"][str(currency_id)]





class HTTPClient2:
    def __init__(self, base_url: str, api_key: str):
        self.api_key = api_key
        self._session = ClientSession(base_url=base_url)

    async def close(self):
        await self._session.close()


class FMPHTTPClient(HTTPClient2):
    async def get_listings_FMP(self):
        url = f"/api/v3/stock-screener?limit=1000&country=US&exchange=NASDAQ&apikey={self.api_key}"
        async with self._session.get(url) as resp:
            return await resp.json()

    async def get_query_FMP(self, query: str):
        url = f"/api/v3/search?query={query}&apikey={self.api_key}"
        async with self._session.get(url) as resp:
            return await resp.json()
