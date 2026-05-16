from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class SessionBase(BaseModel):
    session_name: str


class SessionCreate(SessionBase):
    pass


class SessionUpdate(BaseModel):
    session_name: Optional[str] = None


class MessageInfo(BaseModel):
    message_id: str
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class SessionResponse(SessionBase):
    session_id: str
    message_ids: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime
    messages: Optional[List[MessageInfo]] = None

    class Config:
        from_attributes = True


class MessageBase(BaseModel):
    content: str
    role: str


class MessageCreate(MessageBase):
    session_id: str


class MessageResponse(MessageBase):
    message_id: str
    session_id: str
    created_at: datetime

    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    message_id: str
    session_id: str
    content: str
    role: str
    created_at: datetime
