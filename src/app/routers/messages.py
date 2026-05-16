from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..core.database import get_db
from ..models.models import Message, Session as SessionModel
from ..models.schemas import MessageResponse

router = APIRouter(prefix="/messages", tags=["messages"])


@router.get("/session/{session_id}", response_model=List[MessageResponse])
def get_messages_by_session(session_id: str, db: Session = Depends(get_db)):
    session = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at).all()
    return [
        MessageResponse(
            message_id=msg.message_id,
            session_id=msg.session_id,
            role=msg.role,
            content=msg.content,
            created_at=msg.created_at
        ) for msg in messages
    ]


@router.get("/{message_id}", response_model=MessageResponse)
def get_message(message_id: str, db: Session = Depends(get_db)):
    message = db.query(Message).filter(Message.message_id == message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    return MessageResponse(
        message_id=message.message_id,
        session_id=message.session_id,
        role=message.role,
        content=message.content,
        created_at=message.created_at
    )


@router.delete("/{message_id}")
def delete_message(message_id: str, db: Session = Depends(get_db)):
    message = db.query(Message).filter(Message.message_id == message_id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")

    session = db.query(SessionModel).filter(SessionModel.session_id == message.session_id).first()
    if session:
        message_ids = session.get_message_ids_list()
        if message_id in message_ids:
            message_ids.remove(message_id)
            session.set_message_ids_list(message_ids)
            session.updated_at = message.created_at

    db.delete(message)
    db.commit()

    return {"message": "Message deleted successfully"}
