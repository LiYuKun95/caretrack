from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime
import uuid
import json

from app.database import Base, engine, get_db_session
from app.models import (
    Profile, User, Role, UserProfileRole,
    DailyRecord, DailyRecordEntry, Activity,
    Template, TemplateBlock, Report, AnalysisResult
)

app = FastAPI(title="教育活�动跟踪系统", version="1.0.0")

Base.metadata.create_all(bind=engine)


class ProfileCreate(BaseModel):
    name: str
    description: Optional[str] = None
    metadata: Optional[dict] = None


class UserCreate(BaseModel):
    name: str
    email: str
    current_role: Optional[str] = None


class DailyRecordCreate(BaseModel):
    profile_id: str
    date: date
    title: Optional[str] = None
    notes: Optional[str] = None
    context_type: Optional[str] = None
    session_label: Optional[str] = None


class DailyRecordEntryCreate(BaseModel):
    record_id: str
    type: str
    subtype: Optional[str] = None
    content: dict
    value_text: Optional[str] = None
    value_number: Optional[float] = None
    value_flag: Optional[int] = None
    is_completed: Optional[int] = 0
    order: Optional[int] = 0


class ActivityCreate(BaseModel):
    profile_id: str
    type: str
    title: str
    description: Optional[str] = None
    start_time: datetime
    end_time: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    status: Optional[str] = "planned"
    source_type: Optional[str] = "standalone"
    daily_record_id: Optional[str] = None


class TemplateCreate(BaseModel):
    name: str
    description: Optional[str] = None
    blocks: List[dict] = []


# Profiles API
@app.get("/api/profiles")
def get_profiles(db: Session = Depends(get_db_session)):
    profiles = db.query(Profile).all()
    return [{"id": p.id, "name": p.name, "description": p.description, "status": p.status} for p in profiles]


@app.post("/api/profiles")
def create_profile(profile: ProfileCreate, db: Session = Depends(get_db_session)):
    db_profile = Profile(
        id=str(uuid.uuid4()),
        name=profile.name,
        description=profile.description,
        metadata=json.dumps(profile.metadata) if profile.metadata else None
    )
    db.add(db_profile)
    db.commit()
    db.refresh(db_profile)
    return {"id": db_profile.id, "name": db_profile.name, "status": db_profile.status}


# Users API
@app.get("/api/users")
def get_users(db: Session = Depends(get_db_session)):
    users = db.query(User).all()
    return [{"id": u.id, "name": u.name, "email": u.email, "current_role": u.current_role} for u in users]


@app.post("/api/users")
def create_user(user: UserCreate, db: Session = Depends(get_db_session)):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user = User(
        id=str(uuid.uuid4()),
        name=user.name,
        email=user.email,
        current_role=user.current_role or "user"
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return {"id": db_user.id, "name": db_user.name, "email": db_user.email}


# Daily Records API
@app.get("/api/daily-records")
def get_daily_records(profile_id: Optional[str] = None, db: Session = Depends(get_db_session)):
    query = db.query(DailyRecord)
    if profile_id:
        query = query.filter(DailyRecord.profile_id == profile_id)
    records = query.order_by(DailyRecord.date.desc()).all()
    return [{
        "id": r.id,
        "profile_id": r.profile_id,
        "date": str(r.date),
        "title": r.title,
        "notes": r.notes,
        "context_type": r.context_type,
        "session_label": r.session_label,
        "auto_saved_at": str(r.auto_saved_at) if r.auto_saved_at else None,
        "manually_saved_at": str(r.manually_saved_at) if r.manually_saved_at else None
    } for r in records]


@app.post("/api/daily-records")
def create_daily_record(record: DailyRecordCreate, db: Session = Depends(get_db_session)):
    db_record = DailyRecord(
        id=str(uuid.uuid4()),
        profile_id=record.profile_id,
        date=record.date,
        title=record.title,
        notes=record.notes,
        context_type=record.context_type,
        session_label=record.session_label,
        created_by="system"
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return {"id": db_record.id, "profile_id": db_record.profile_id, "date": str(db_record.date)}


@app.get("/api/daily-records/{record_id}/entries")
def get_daily_record_entries(record_id: str, db: Session = Depends(get_db_session)):
    entries = db.query(DailyRecordEntry).filter(
        DailyRecordEntry.record_id == record_id
    ).order_by(DailyRecordEntry.order).all()
    return [{
        "id": e.id,
        "record_id": e.record_id,
        "type": e.type,
        "subtype": e.subtype,
        "content": json.loads(e.content) if e.content else {},
        "value_text": e.value_text,
        "value_number": e.value_number,
        "value_flag": e.value_flag,
        "is_completed": e.is_completed,
        "order": e.order
    } for e in entries]


@app.post("/api/daily-records/{record_id}/entries")
def create_daily_record_entry(record_id: str, entry: DailyRecordEntryCreate, db: Session = Depends(get_db_session)):
    db_entry = DailyRecordEntry(
        id=str(uuid.uuid4()),
        record_id=record_id,
        type=entry.type,
        subtype=entry.subtype,
        content=json.dumps(entry.content),
        value_text=entry.value_text,
        value_number=entry.value_number,
        value_flag=entry.value_flag,
        is_completed=entry.is_completed or 0,
        order=entry.order or 0
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    
    record = db.query(DailyRecord).filter(DailyRecord.id == record_id).first()
    if record:
        record.auto_saved_at = datetime.now()
        db.commit()
    
    return {"id": db_entry.id, "type": db_entry.type, "is_completed": db_entry.is_completed}


# Activities API
@app.get("/api/activities")
def get_activities(profile_id: Optional[str] = None, db: Session = Depends(get_db_session)):
    query = db.query(Activity)
    if profile_id:
        query = query.filter(Activity.profile_id == profile_id)
    activities = query.order_by(Activity.start_time.desc()).all()
    return [{
        "id": a.id,
        "profile_id": a.profile_id,
        "type": a.type,
        "title": a.title,
        "description": a.description,
        "start_time": str(a.start_time),
        "end_time": str(a.end_time) if a.end_time else None,
        "duration_minutes": a.duration_minutes,
        "status": a.status,
        "source_type": a.source_type,
        "daily_record_id": a.daily_record_id
    } for a in activities]


@app.post("/api/activities")
def create_activity(activity: ActivityCreate, db: Session = Depends(get_db_session)):
    db_activity = Activity(
        id=str(uuid.uuid4()),
        profile_id=activity.profile_id,
        type=activity.type,
        title=activity.title,
        description=activity.description,
        start_time=activity.start_time,
        end_time=activity.end_time,
        duration_minutes=activity.duration_minutes,
        status=activity.status or "planned",
        source_type=activity.source_type or "standalone",
        daily_record_id=activity.daily_record_id,
        created_by="system"
    )
    db.add(db_activity)
    db.commit()
    db.refresh(db_activity)
    return {"id": db_activity.id, "title": db_activity.title, "status": db_activity.status}


@app.put("/api/activities/{activity_id}")
def update_activity(activity_id: str, activity: ActivityCreate, db: Session = Depends(get_db_session)):
    db_activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if not db_activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    
    db_activity.type = activity.type
    db_activity.title = activity.title
    db_activity.description = activity.description
    db_activity.start_time = activity.start_time
    db_activity.end_time = activity.end_time
    db_activity.duration_minutes = activity.duration_minutes
    db_activity.status = activity.status
    db_activity.source_type = activity.source_type
    db_activity.daily_record_id = activity.daily_record_id
    
    db.commit()
    db.refresh(db_activity)
    return {"id": db_activity.id, "title": db_activity.title, "status": db_activity.status}


# Templates API
@app.get("/api/templates")
def get_templates(db: Session = Depends(get_db_session)):
    templates = db.query(Template).all()
    result = []
    for t in templates:
        blocks = db.query(TemplateBlock).filter(
            TemplateBlock.template_id == t.id
        ).order_by(TemplateBlock.order).all()
        result.append({
            "id": t.id,
            "name": t.name,
            "description": t.description,
            "blocks": [{
                "id": b.id,
                "type": b.type,
                "content": json.loads(b.content) if b.content else {},
                "order": b.order
            } for b in blocks]
        })
    return result


@app.post("/api/templates")
def create_template(template: TemplateCreate, db: Session = Depends(get_db_session)):
    db_template = Template(
        id=str(uuid.uuid4()),
        name=template.name,
        description=template.description,
        created_by="system"
    )
    db.add(db_template)
    db.commit()
    
    for i, block_data in enumerate(template.blocks):
        db_block = TemplateBlock(
            id=str(uuid.uuid4()),
            template_id=db_template.id,
            type=block_data.get("type", "text"),
            content=json.dumps(block_data.get("content", {})),
            order=i
        )
        db.add(db_block)
    
    db.commit()
    return {"id": db_template.id, "name": db_template.name}


# Analysis API
@app.get("/api/analysis/{profile_id}")
def get_analysis(profile_id: str, db: Session = Depends(get_db_session)):
    records = db.query(DailyRecord).filter(DailyRecord.profile_id == profile_id).all()
    entries = db.query(DailyRecordEntry).filter(
        DailyRecordEntry.record_id.in_([r.id for r in records])
    ).all()
    
    total_entries = len(entries)
    completed_entries = sum(1 for e in entries if e.is_completed)
    
    attention_score = 70 if total_entries > 0 else 0
    emotion_score = 75
    behavior_score = 80
    
    return {
        "profile_id": profile_id,
        "attention_score": attention_score,
        "emotion_score": emotion_score,
        "behavior_score": behavior_score,
        "composite_score": (attention_score * 0.4 + emotion_score * 0.3 + behavior_score * 0.3),
        "total_records": len(records),
        "total_entries": total_entries,
        "completed_entries": completed_entries
    }


# Reports API
@app.get("/api/reports")
def get_reports(profile_id: Optional[str] = None, db: Session = Depends(get_db_session)):
    query = db.query(Report)
    if profile_id:
        query = query.filter(Report.profile_id == profile_id)
    reports = query.order_by(Report.created_at.desc()).all()
    return [{
        "id": r.id,
        "profile_id": r.profile_id,
        "type": r.type,
        "title": r.title,
        "content": json.loads(r.content) if r.content else {},
        "shareable_link": r.shareable_link,
        "created_at": str(r.created_at)
    } for r in reports]


@app.post("/api/reports")
def create_report(title: str, profile_id: str, report_type: str, content: dict, db: Session = Depends(get_db_session)):
    db_report = Report(
        id=str(uuid.uuid4()),
        profile_id=profile_id,
        type=report_type,
        title=title,
        content=json.dumps(content),
        generated_by="system"
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    return {"id": db_report.id, "title": db_report.title}


# Frontend
@app.get("/", response_class=HTMLResponse)
async def read_root():
    with open("app/templates/index.html", "r", encoding="utf-8") as f:
        return f.read()


@app.get("/dashboard", response_class=HTMLResponse)
async def read_dashboard():
    with open("app/templates/dashboard.html", "r", encoding="utf-8") as f:
        return f.read()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
