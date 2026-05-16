import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from src.app.core.database import engine, Base
from src.app.models.models import Session, Message

def init_db():
    print("Initializing database...")
    Base.metadata.create_all(bind=engine)
    print("Database initialized successfully!")

if __name__ == "__main__":
    init_db()
