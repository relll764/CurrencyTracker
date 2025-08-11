from fastapi import FastAPI
import uvicorn
from router import router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.include_router(router)


origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=6000, reload=True)
