# Educational Activity Tracking System Design

## 1. System Rules

1. **Profile-Centric Architecture**: The entire system revolves around the "profile" entity as the core.
2. **Profile-Linked Data**: All data records must be associated with a `profile_id` to ensure data integrity and context.
3. **Private Workspaces**: Each user has a private workspace; users cannot access others' data.
4. **Flexible User Roles**: User roles are dynamic and can be modified without system-wide changes.
5. **Long-Term Storage**: Data must be designed for persistence and continuity over extended periods.
6. **Smooth User Handover**: The system must facilitate seamless transition when users change roles or responsibilities.
7. **Quick Profile Understanding**: New users should be able to comprehend a profile quickly through system-generated summaries.
8. **Structured Data**: All data must be organized using numbers, categories, and tags for consistency and analysis.
9. **Local Analysis Logic**: Basic data analysis capabilities are built into the system without relying on external services.
10. **Simplicity & Modularity**: The system design prioritizes simplicity and modular architecture.
11. **Avoid Unnecessary Complexity**: Features and implementations must be minimal and purpose-driven.
12. **Data Persistence**: All profile data must remain available long-term.

---

## 2. Module Structure

### 2.1 profile_core
- **Purpose**: Manages the core profile entity and its basic attributes
- **Responsibilities**:
  - Profile creation, update, deletion
  - Basic profile metadata management
  - Profile status tracking
  - Profile identification and uniqueness
  - Long-term profile maintenance

### 2.2 activity_records
- **Purpose**: Tracks all educational activities linked to profiles
- **Responsibilities**:
  - Activity logging and timestamping
  - Activity categorization
  - Activity duration tracking
  - Activity metadata storage
  - Progress tracking

### 2.3 daily_record
- **Purpose**: Manages structured daily logs
- **Responsibilities**:
  - Basic info recording
  - Session tracking
  - Behavior tracking
  - State tracking
  - Interaction tracking
  - Selection (checkbox) support
  - Text input support
  - Auto-save functionality
  - Real-time save functionality
  - Manual save functionality

### 2.4 template_builder
- **Purpose**: Creates reusable templates for consistent data entry
- **Responsibilities**:
  - Template creation and management
  - Template versioning
  - Template application to records
  - Custom field definitions
  - Block-based template building
  - Block reordering
  - Template editing and deletion

### 2.5 calendar_system
- **Purpose**: Manages calendar-based data storage
- **Responsibilities**:
  - Daily data storage
  - Date selection for reports
  - Calendar view management
  - Date-based data retrieval

### 2.6 report_system
- **Purpose**: Generates structured reports from activity data
- **Responsibilities**:
  - Report template management
  - Scheduled report generation
  - Report export capabilities
  - Report distribution
  - Report editing
  - Report saving
  - Report sharing (view only)
  - Summary report generation from selected dates

### 2.7 analysis_module
- **Purpose**: Performs basic data analysis on activity records
- **Responsibilities**:
  - Trend analysis
  - Statistical calculations
  - Pattern recognition
  - Insight generation
  - Analysis output management

### 2.8 handover_summary
- **Purpose**: Facilitates smooth user handovers
- **Responsibilities**:
  - Handover package generation
  - Profile summary compilation
  - Transition checklist management
  - Handover documentation

### 2.9 media_resources
- **Purpose**: Manages media files associated with activities and profiles
- **Responsibilities**:
  - File upload and storage
  - Media organization and tagging
  - Media access control
  - Media metadata management
  - Image card creation
  - Categorized folder management
  - Click-to-enlarge functionality
  - Step-by-step flow creation
  - Private storage enforcement
  - Secure storage implementation

### 2.10 resource_library
- **Purpose**: Manages shared resources
- **Responsibilities**:
  - Admin: upload and manage resources
  - User: view-only access
  - Resource categorization

### 2.11 workspace_management
- **Purpose**: Manages private user workspaces
- **Responsibilities**:
  - Workspace creation and management
  - Access isolation between users
  - Workspace-specific settings

### 2.12 access_control
- **Purpose**: Manages user roles and permissions
- **Responsibilities**:
  - Role definition and assignment
  - Permission management
  - Access logging
  - Role transition handling
  - Private workspace access control

---

## 3. Data Model Overview

### 3.1 Core Entities

#### Profile
- `profile_id` (UUID, Primary Key)
- `name` (String)
- `description` (Text)
- `status` (Enum: active, inactive, archived)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)
- `metadata` (JSON)

#### User
- `user_id` (UUID, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `current_role` (String)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### Role
- `role_id` (UUID, Primary Key)
- `name` (String, Unique)
- `permissions` (JSON)
- `description` (Text)
- `created_at` (Timestamp)

#### UserRole
- `user_role_id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `role_id` (UUID, Foreign Key)
- `profile_id` (UUID, Foreign Key)
- `assigned_at` (Timestamp)
- `expires_at` (Timestamp, Optional)

#### Workspace
- `workspace_id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `name` (String)
- `description` (Text)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)
- `settings` (JSON)

### 3.2 Activity Data

#### Activity
- `activity_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `type` (String, Category)
- `title` (String)
- `description` (Text)
- `start_time` (Timestamp)
- `end_time` (Timestamp)
- `duration_minutes` (Integer)
- `status` (Enum: planned, in_progress, completed, cancelled)
- `created_by` (UUID, Foreign Key)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### ActivityTag
- `tag_id` (UUID, Primary Key)
- `activity_id` (UUID, Foreign Key)
- `tag` (String)
- `created_at` (Timestamp)

#### DailyRecord
- `record_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `date` (Date)
- `basic_info` (JSON)
- `session_tracking` (JSON)
- `behavior_tracking` (JSON)
- `state_tracking` (JSON)
- `interaction_tracking` (JSON)
- `auto_saved_at` (Timestamp, Optional)
- `manually_saved_at` (Timestamp, Optional)
- `created_by` (UUID, Foreign Key)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### Template
- `template_id` (UUID, Primary Key)
- `name` (String)
- `description` (Text)
- `created_by` (UUID, Foreign Key)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### TemplateBlock
- `block_id` (UUID, Primary Key)
- `template_id` (UUID, Foreign Key)
- `type` (String, e.g., checkbox, text, section)
- `content` (JSON)
- `order` (Integer)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### 3.3 Analysis & Reporting

#### Report
- `report_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `type` (String)
- `title` (String)
- `content` (JSON)
- `generated_by` (UUID, Foreign Key)
- `generated_at` (Timestamp)
- `updated_at` (Timestamp)
- `shareable_link` (String, Optional)
- `share_expires_at` (Timestamp, Optional)

#### AnalysisResult
- `analysis_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `analysis_type` (String)
- `result` (JSON)
- `generated_at` (Timestamp)

### 3.4 Calendar

#### CalendarEvent
- `event_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `date` (Date)
- `record_id` (UUID, Foreign Key, Optional)
- `title` (String)
- `description` (Text, Optional)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### 3.5 Handover

#### Handover
- `handover_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `from_user_id` (UUID, Foreign Key)
- `to_user_id` (UUID, Foreign Key)
- `summary` (Text)
- `checklist` (JSON)
- `status` (Enum: pending, in_progress, completed)
- `created_at` (Timestamp)
- `completed_at` (Timestamp, Optional)

### 3.6 Media

#### Media
- `media_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `activity_id` (UUID, Foreign Key, Optional)
- `record_id` (UUID, Foreign Key, Optional)
- `folder_id` (UUID, Foreign Key, Optional)
- `file_name` (String)
- `file_type` (String)
- `file_size` (Integer)
- `storage_path` (String)
- `tags` (Array of Strings)
- `is_public` (Boolean, Default: false)
- `uploaded_by` (UUID, Foreign Key)
- `uploaded_at` (Timestamp)

#### MediaFolder
- `folder_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `name` (String)
- `description` (Text, Optional)
- `parent_folder_id` (UUID, Foreign Key, Optional)
- `created_by` (UUID, Foreign Key)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

#### MediaFlow
- `flow_id` (UUID, Primary Key)
- `profile_id` (UUID, Foreign Key)
- `name` (String)
- `description` (Text, Optional)
- `steps` (JSON)
- `created_by` (UUID, Foreign Key)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

### 3.7 Resource Library

#### Resource
- `resource_id` (UUID, Primary Key)
- `name` (String)
- `description` (Text)
- `file_path` (String)
- `file_type` (String)
- `file_size` (Integer)
- `category` (String)
- `uploaded_by` (UUID, Foreign Key)
- `uploaded_at` (Timestamp)
- `updated_at` (Timestamp)

---

## 4. Module Relationships

```
profile_core (core)
    ↓
    ├→ activity_records
    │       ↓
    │       ├→ daily_record
    │       │       ↓
    │       │       └→ calendar_system
    │       ├→ template_builder
    │       │       └→ template_builder (blocks)
    │       └→ media_resources
    │               ↓
    │               ├→ media_resources (folders)
    │               └→ media_resources (flows)
    │
    ├→ analysis_module
    │       ↓
    │       └→ report_system
    │               ↓
    │               └→ calendar_system (date selection)
    │
    ├→ handover_summary
    │
    ├→ resource_library
    │
    ├→ workspace_management
    │
    └→ access_control (cross-cutting)
```

---

## 5. Key Design Principles

- **Decoupled Modules**: Each module operates independently with clear interfaces
- **Event-Driven**: Modules communicate through events where appropriate
- **Configuration Over Code**: Behavior should be configurable rather than hard-coded
- **Audit-Friendly**: All changes are tracked with timestamps and user attribution
- **Scalable**: Designed to handle growth in profiles and activities
