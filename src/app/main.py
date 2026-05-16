from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.database import engine, Base
from .routers import sessions, messages, chat

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="DeepMemo API",
    description="知识库问答助手后端API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sessions.router)
app.include_router(messages.router)
app.include_router(chat.router)


@app.get("/")
def root():
    return {"message": "DeepMemo API is running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
