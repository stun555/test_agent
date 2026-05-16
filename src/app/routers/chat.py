from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from ..core.database import get_db
from ..models.models import Session as SessionModel, Message
from ..models.schemas import ChatRequest, ChatResponse
from ..services.ai_service import ai_service

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/", response_model=ChatResponse)
def chat(chat_request: ChatRequest, db: Session = Depends(get_db)):
    session = db.query(SessionModel).filter(SessionModel.session_id == chat_request.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    user_message = Message(
        session_id=chat_request.session_id,
        role="user",
        content=chat_request.message
    )
    db.add(user_message)
    db.commit()
    db.refresh(user_message)

    session_messages = db.query(Message).filter(Message.session_id == chat_request.session_id).order_by(Message.created_at).all()
    messages_for_llm = [
        {
            "role": msg.role,
            "content": msg.content
        } for msg in session_messages
    ]

    try:
        ai_response_content = ai_service.chat(messages_for_llm)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

    ai_message = Message(
        session_id=chat_request.session_id,
        role="ai",
        content=ai_response_content
    )
    db.add(ai_message)
    db.commit()
    db.refresh(ai_message)

    message_ids = session.get_message_ids_list()
    message_ids.append(user_message.message_id)
    message_ids.append(ai_message.message_id)
    session.set_message_ids_list(message_ids)
    session.updated_at = datetime.utcnow()
    db.commit()

    return ChatResponse(
        message_id=ai_message.message_id,
        session_id=ai_message.session_id,
        content=ai_message.content,
        role=ai_message.role,
        created_at=ai_message.created_at
    )
