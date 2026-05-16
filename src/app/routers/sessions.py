from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..core.database import get_db
from ..models.models import Session as SessionModel, Message
from ..models.schemas import SessionCreate, SessionUpdate, SessionResponse

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("/", response_model=SessionResponse)
def create_session(session_data: SessionCreate, db: Session = Depends(get_db)):
    session = SessionModel(session_name=session_data.session_name)
    db.add(session)
    db.commit()
    db.refresh(session)

    return SessionResponse(
        session_id=session.session_id,
        session_name=session.session_name,
        message_ids=session.get_message_ids_list(),
        created_at=session.created_at,
        updated_at=session.updated_at,
        messages=[]
    )


@router.get("/", response_model=List[SessionResponse])
def get_sessions(db: Session = Depends(get_db)):
    sessions = db.query(SessionModel).order_by(SessionModel.updated_at.desc()).all()
    result = []
    for session in sessions:
        messages = db.query(Message).filter(Message.session_id == session.session_id).order_by(Message.created_at).all()
        result.append(SessionResponse(
            session_id=session.session_id,
            session_name=session.session_name,
            message_ids=session.get_message_ids_list(),
            created_at=session.created_at,
            updated_at=session.updated_at,
            messages=[{
                "message_id": msg.message_id,
                "role": msg.role,
                "content": msg.content,
                "created_at": msg.created_at
            } for msg in messages]
        ))
    return result


@router.get("/{session_id}", response_model=SessionResponse)
def get_session(session_id: str, db: Session = Depends(get_db)):
    session = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at).all()
    return SessionResponse(
        session_id=session.session_id,
        session_name=session.session_name,
        message_ids=session.get_message_ids_list(),
        created_at=session.created_at,
        updated_at=session.updated_at,
        messages=[{
            "message_id": msg.message_id,
            "role": msg.role,
            "content": msg.content,
            "created_at": msg.created_at
        } for msg in messages]
    )


@router.put("/{session_id}", response_model=SessionResponse)
def update_session(session_id: str, session_data: SessionUpdate, db: Session = Depends(get_db)):
    session = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    if session_data.session_name is not None:
        session.session_name = session_data.session_name

    db.commit()
    db.refresh(session)

    messages = db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at).all()
    return SessionResponse(
        session_id=session.session_id,
        session_name=session.session_name,
        message_ids=session.get_message_ids_list(),
        created_at=session.created_at,
        updated_at=session.updated_at,
        messages=[{
            "message_id": msg.message_id,
            "role": msg.role,
            "content": msg.content,
            "created_at": msg.created_at
        } for msg in messages]
    )


@router.delete("/{session_id}")
def delete_session(session_id: str, db: Session = Depends(get_db)):
    session = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    db.delete(session)
    db.commit()

    return {"message": "Session deleted successfully"}
