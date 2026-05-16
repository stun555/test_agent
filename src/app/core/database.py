from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import yaml
import os

config_path = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'config', 'database.yaml')
with open(config_path, 'r', encoding='utf-8') as f:
    db_config = yaml.safe_load(f)

database_url = f"sqlite:///{db_config['database']['path']}"

engine = create_engine(
    database_url,
    connect_args={"check_same_thread": False},
    echo=db_config['database'].get('echo', False)
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
