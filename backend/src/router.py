from fastapi import APIRouter
from init import cmc_client
from init import fmp_client

from pydantic import BaseModel

router = APIRouter()

@router.get("/cryptocurrencies")
async def get_cryptocurrencies():
    return await cmc_client.get_listings()


@router.get("/cryptocurrencies/{currency_id}")
async def get_cryptocurrency(currency_id: int):
    return await cmc_client.get_currency(currency_id)


@router.get("/fond")
async def get_cryptocurrencies():
    return await fmp_client.get_listings_FMP()

@router.get("/fond/{query}")
async def get_cryptocurrency(query: str):
    return await fmp_client.get_query_FMP(query)

"""
class LoginData(BaseModel):
    login: str
    parol: str

@router.post("/login")
async def login(data: LoginData):
    if data.login == "admin" and data.parol == "admin":
        return {"message": "Успешный вход"}
    return {"message": "Неверный логин или пароль"}

"""