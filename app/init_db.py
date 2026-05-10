from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base, Profile, User, Role, UserProfileRole
import uuid
import json

DATABASE_URL = "sqlite:///./education_tracker.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db():
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        existing_profile = db.query(Profile).first()
        if not existing_profile:
            default_profile = Profile(
                id=str(uuid.uuid4()),
                name="Default Profile",
                description="Default profile for initial setup",
                status="active",
                metadata=json.dumps({"created_by": "system"})
            )
            db.add(default_profile)
            
            default_user = User(
                id=str(uuid.uuid4()),
                name="Admin User",
                email="admin@example.com",
                current_role="admin"
            )
            db.add(default_user)
            
            admin_role = Role(
                id=str(uuid.uuid4()),
                name="admin",
                permissions=json.dumps(["read", "write", "delete", "manage"]),
                description="Administrator role with full access"
            )
            db.add(admin_role)
            
            viewer_role = Role(
                id=str(uuid.uuid4()),
                name="viewer",
                permissions=json.dumps(["read"]),
                description="Viewer role with read-only access"
            )
            db.add(viewer_role)
            
            db.commit()
            print("Database initialized with default data")
        else:
            print("Database already initialized")
    finally:
        db.close()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
