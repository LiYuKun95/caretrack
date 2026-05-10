# Database Design for Educational Activity Tracking System

## 1. Tables List

1. `profiles`
2. `users`
3. `roles`
4. `user_roles`
5. `workspaces`
6. `activities`
7. `activity_tags`
8. `daily_records`
9. `templates`
10. `template_blocks`
11. `calendar_events`
12. `reports`
13. `analysis_results`
14. `handovers`
15. `media`
16. `media_folders`
17. `media_flows`
18. `resources`

## 2. Table Definitions

### 2.1 profiles
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `name` | TEXT | Profile name |
| `description` | TEXT | Profile description |
| `status` | TEXT | Profile status (active, inactive, archived) |
| `metadata` | TEXT | JSON metadata |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.2 users
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `name` | TEXT | User name |
| `email` | TEXT | User email (unique) |
| `current_role` | TEXT | Current user role |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.3 roles
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `name` | TEXT | Role name (unique) |
| `permissions` | TEXT | JSON permissions |
| `description` | TEXT | Role description |
| `created_at` | TIMESTAMP | Creation timestamp |

### 2.4 user_roles
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `user_id` | TEXT | Foreign key to users |
| `role_id` | TEXT | Foreign key to roles |
| `profile_id` | TEXT | Foreign key to profiles |
| `assigned_at` | TIMESTAMP | Assignment timestamp |
| `expires_at` | TIMESTAMP | Expiration timestamp (optional) |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.5 workspaces
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `user_id` | TEXT | Foreign key to users |
| `name` | TEXT | Workspace name |
| `description` | TEXT | Workspace description |
| `settings` | TEXT | JSON settings |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.6 activities
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `type` | TEXT | Activity type |
| `title` | TEXT | Activity title |
| `description` | TEXT | Activity description |
| `start_time` | TIMESTAMP | Start time |
| `end_time` | TIMESTAMP | End time |
| `duration_minutes` | INTEGER | Duration in minutes |
| `status` | TEXT | Status (planned, in_progress, completed, cancelled) |
| `created_by` | TEXT | Foreign key to users |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.7 activity_tags
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `activity_id` | TEXT | Foreign key to activities |
| `tag` | TEXT | Tag name |
| `created_at` | TIMESTAMP | Creation timestamp |

### 2.8 daily_records
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `date` | DATE | Record date |
| `basic_info` | TEXT | JSON basic information |
| `session_tracking` | TEXT | JSON session tracking data |
| `behavior_tracking` | TEXT | JSON behavior tracking data |
| `state_tracking` | TEXT | JSON state tracking data |
| `interaction_tracking` | TEXT | JSON interaction tracking data |
| `auto_saved_at` | TIMESTAMP | Auto-save timestamp |
| `manually_saved_at` | TIMESTAMP | Manual save timestamp |
| `created_by` | TEXT | Foreign key to users |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.9 templates
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `name` | TEXT | Template name |
| `description` | TEXT | Template description |
| `created_by` | TEXT | Foreign key to users |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.10 template_blocks
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `template_id` | TEXT | Foreign key to templates |
| `type` | TEXT | Block type (checkbox, text, section) |
| `content` | TEXT | JSON block content |
| `order` | INTEGER | Block order |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.11 calendar_events
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `date` | DATE | Event date |
| `record_id` | TEXT | Foreign key to daily_records (optional) |
| `title` | TEXT | Event title |
| `description` | TEXT | Event description |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.12 reports
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `type` | TEXT | Report type |
| `title` | TEXT | Report title |
| `content` | TEXT | JSON report content |
| `generated_by` | TEXT | Foreign key to users |
| `shareable_link` | TEXT | Shareable link (optional) |
| `share_expires_at` | TIMESTAMP | Share link expiration (optional) |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.13 analysis_results
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `analysis_type` | TEXT | Analysis type |
| `result` | TEXT | JSON analysis result |
| `created_at` | TIMESTAMP | Creation timestamp |

### 2.14 handovers
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `from_user_id` | TEXT | Foreign key to users |
| `to_user_id` | TEXT | Foreign key to users |
| `summary` | TEXT | Handover summary |
| `checklist` | TEXT | JSON checklist |
| `status` | TEXT | Status (pending, in_progress, completed) |
| `completed_at` | TIMESTAMP | Completion timestamp |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.15 media
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `activity_id` | TEXT | Foreign key to activities (optional) |
| `record_id` | TEXT | Foreign key to daily_records (optional) |
| `folder_id` | TEXT | Foreign key to media_folders (optional) |
| `file_name` | TEXT | File name |
| `file_type` | TEXT | File type |
| `file_size` | INTEGER | File size in bytes |
| `storage_path` | TEXT | Storage path reference |
| `tags` | TEXT | JSON array of tags |
| `is_public` | INTEGER | Boolean (0/1) |
| `uploaded_by` | TEXT | Foreign key to users |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.16 media_folders
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `name` | TEXT | Folder name |
| `description` | TEXT | Folder description |
| `parent_folder_id` | TEXT | Foreign key to media_folders (optional) |
| `created_by` | TEXT | Foreign key to users |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.17 media_flows
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `profile_id` | TEXT | Foreign key to profiles |
| `name` | TEXT | Flow name |
| `description` | TEXT | Flow description |
| `steps` | TEXT | JSON steps |
| `created_by` | TEXT | Foreign key to users |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### 2.18 resources
| Field | Data Type | Description |
|-------|-----------|-------------|
| `id` | TEXT | Primary key (UUID) |
| `name` | TEXT | Resource name |
| `description` | TEXT | Resource description |
| `file_path` | TEXT | File path reference |
| `file_type` | TEXT | File type |
| `file_size` | INTEGER | File size in bytes |
| `category` | TEXT | Resource category |
| `uploaded_by` | TEXT | Foreign key to users |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

## 3. Relationships

### 3.1 Core Relationships
- **profiles ↔ users**: Many-to-many (via user_roles)
- **profiles ↔ activities**: One-to-many (profile_id in activities)
- **profiles ↔ daily_records**: One-to-many (profile_id in daily_records)
- **profiles ↔ reports**: One-to-many (profile_id in reports)
- **profiles ↔ analysis_results**: One-to-many (profile_id in analysis_results)
- **profiles ↔ handovers**: One-to-many (profile_id in handovers)
- **profiles ↔ media**: One-to-many (profile_id in media)
- **profiles ↔ media_folders**: One-to-many (profile_id in media_folders)
- **profiles ↔ media_flows**: One-to-many (profile_id in media_flows)

### 3.2 Other Relationships
- **users ↔ workspaces**: One-to-many (user_id in workspaces)
- **users ↔ user_roles**: One-to-many (user_id in user_roles)
- **roles ↔ user_roles**: One-to-many (role_id in user_roles)
- **activities ↔ activity_tags**: One-to-many (activity_id in activity_tags)
- **templates ↔ template_blocks**: One-to-many (template_id in template_blocks)
- **daily_records ↔ calendar_events**: One-to-one (record_id in calendar_events)
- **media_folders ↔ media**: One-to-many (folder_id in media)
- **media_folders ↔ media_folders**: Self-referential (parent_folder_id)

## 4. Design Notes

1. **SQLite Considerations**:
   - UUIDs are stored as TEXT
   - JSON data is stored as TEXT (SQLite doesn't have native JSON type, but supports JSON functions)
   - Dates and timestamps use SQLite's DATE and TIMESTAMP types
   - Boolean values use INTEGER (0/1)

2. **Scalability**:
   - Tables are normalized to avoid redundancy
   - Foreign keys are used to maintain referential integrity
   - Indexes can be added on frequently queried fields (e.g., profile_id, date, created_at)

3. **Security**:
   - Media files are stored by reference (storage_path) rather than in the database
   - Access control is managed through the user_roles table
   - Private workspaces are enforced through workspace_management

4. **Flexibility**:
   - JSON fields are used for flexible data structures (metadata, tracking data, etc.)
   - Template system supports custom blocks and ordering
   - Multiple profiles per user are supported through the user_roles table

5. **Long-term Storage**:
   - All tables include created_at and updated_at timestamps
   - Profiles have status field for archiving
   - No hard delete operations (soft deletes through status fields where appropriate)
