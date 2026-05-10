from sqlalchemy import Column, String, Date, TIMESTAMP, INTEGER, TEXT, REAL, func
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

Base = declarative_base()

DATABASE_URL = "sqlite:///./education_tracker.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    description = Column(TEXT)
    status = Column(String, nullable=False, default="active")
    profile_metadata = Column(TEXT)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False, unique=True)
    current_role = Column(String)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class Role(Base):
    __tablename__ = "roles"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False, unique=True)
    permissions = Column(TEXT)
    description = Column(TEXT)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())


class UserProfileRole(Base):
    __tablename__ = "user_profile_roles"

    id = Column(String, primary_key=True)
    user_id = Column(String, nullable=False)
    role_id = Column(String, nullable=False)
    profile_id = Column(String, nullable=False)
    assigned_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    expires_at = Column(TIMESTAMP)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class DailyRecord(Base):
    __tablename__ = "daily_records"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    date = Column(Date, nullable=False)
    title = Column(String)
    notes = Column(TEXT)
    context_type = Column(String)
    session_label = Column(String)
    auto_saved_at = Column(TIMESTAMP)
    manually_saved_at = Column(TIMESTAMP)
    created_by = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class DailyRecordEntry(Base):
    __tablename__ = "daily_record_entries"

    id = Column(String, primary_key=True)
    record_id = Column(String, nullable=False)
    type = Column(String, nullable=False)
    subtype = Column(String)
    content = Column(TEXT, nullable=False)
    value_text = Column(TEXT)
    value_number = Column(REAL)
    value_flag = Column(INTEGER)
    is_completed = Column(INTEGER, nullable=False, default=0)
    order = Column(INTEGER, nullable=False, default=0)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class Activity(Base):
    __tablename__ = "activities"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    type = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(TEXT)
    start_time = Column(TIMESTAMP, nullable=False)
    end_time = Column(TIMESTAMP)
    duration_minutes = Column(INTEGER)
    status = Column(String, nullable=False, default="planned")
    source_type = Column(String, nullable=False, default="standalone")
    daily_record_id = Column(String)
    created_by = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class ActivityTag(Base):
    __tablename__ = "activity_tags"

    id = Column(String, primary_key=True)
    activity_id = Column(String, nullable=False)
    tag = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())


class Template(Base):
    __tablename__ = "templates"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    description = Column(TEXT)
    created_by = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class TemplateBlock(Base):
    __tablename__ = "template_blocks"

    id = Column(String, primary_key=True)
    template_id = Column(String, nullable=False)
    type = Column(String, nullable=False)
    content = Column(TEXT, nullable=False)
    order = Column(INTEGER, nullable=False, default=0)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    date = Column(Date, nullable=False)
    record_id = Column(String)
    title = Column(String, nullable=False)
    description = Column(TEXT)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class Report(Base):
    __tablename__ = "reports"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    type = Column(String, nullable=False)
    title = Column(String, nullable=False)
    content = Column(TEXT, nullable=False)
    generated_by = Column(String, nullable=False)
    shareable_link = Column(String)
    share_expires_at = Column(TIMESTAMP)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    analysis_type = Column(String, nullable=False)
    result = Column(TEXT, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())


class Handover(Base):
    __tablename__ = "handovers"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    from_user_id = Column(String, nullable=False)
    to_user_id = Column(String, nullable=False)
    summary = Column(TEXT)
    checklist = Column(TEXT)
    status = Column(String, nullable=False, default="pending")
    completed_at = Column(TIMESTAMP)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class Media(Base):
    __tablename__ = "media"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    activity_id = Column(String)
    record_id = Column(String)
    folder_id = Column(String)
    file_name = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    file_size = Column(INTEGER)
    storage_path = Column(String, nullable=False)
    tags = Column(TEXT)
    is_public = Column(INTEGER, default=0)
    uploaded_by = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class MediaFolder(Base):
    __tablename__ = "media_folders"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    name = Column(String, nullable=False)
    description = Column(TEXT)
    parent_folder_id = Column(String)
    created_by = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class MediaFlow(Base):
    __tablename__ = "media_flows"

    id = Column(String, primary_key=True)
    profile_id = Column(String, nullable=False)
    name = Column(String, nullable=False)
    description = Column(TEXT)
    steps = Column(TEXT, nullable=False)
    created_by = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())


class Resource(Base):
    __tablename__ = "resources"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    description = Column(TEXT)
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    file_size = Column(INTEGER)
    category = Column(String, nullable=False)
    uploaded_by = Column(String, nullable=False)
    created_at = Column(TIMESTAMP, nullable=False, server_default=func.now())
    updated_at = Column(TIMESTAMP, nullable=False, server_default=func.now(), onupdate=func.now())
