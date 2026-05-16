from sqlalchemy import Column, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import json

from ..core.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class Session(Base):
    __tablename__ = "session"

    session_id = Column(String, primary_key=True, default=generate_uuid)
    session_name = Column(String, nullable=False)
    message_ids = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    messages = relationship("Message", back_populates="session", cascade="all, delete-orphan")

    def get_message_ids_list(self):
        if not self.message_ids:
            return []
        return json.loads(self.message_ids)

    def set_message_ids_list(self, message_ids_list):
        self.message_ids = json.dumps(message_ids_list)


class Message(Base):
    __tablename__ = "message"

    message_id = Column(String, primary_key=True, default=generate_uuid)
    session_id = Column(String, ForeignKey("session.session_id", ondelete="CASCADE"), nullable=False)
    role = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("Session", back_populates="messages")
