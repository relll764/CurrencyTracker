from config import settings
from http_client import CMCHTTPClient
from http_client import FMPHTTPClient

cmc_client = CMCHTTPClient(
    base_url="https://pro-api.coinmarketcap.com",
    api_key=settings.CMC_API_KEY
)

fmp_client = FMPHTTPClient(
    base_url="https://financialmodelingprep.com",
    api_key=settings.FMP_API_KEY
)