# Activity and Daily Record Tables Schema

## 1. daily_records

| Field | Data Type | Constraints | Description |
|-------|-----------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Unique identifier (UUID) for the daily record |
| `profile_id` | TEXT | NOT NULL REFERENCES profiles(id) | Foreign key to profiles table |
| `date` | DATE | NOT NULL | Date of the record |
| `title` | TEXT | | Optional title for the day |
| `notes` | TEXT | | General notes for the day |
| `context_type` | TEXT | | Context type for the record |
| `session_label` | TEXT | | Session label for the record |
| `auto_saved_at` | TIMESTAMP | | Timestamp of last auto-save |
| `manually_saved_at` | TIMESTAMP | | Timestamp of last manual save |
| `created_by` | TEXT | NOT NULL REFERENCES users(id) | Foreign key to users table |
| `created_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

## 2. daily_record_entries

| Field | Data Type | Constraints | Description |
|-------|-----------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Unique identifier (UUID) for the entry |
| `record_id` | TEXT | NOT NULL REFERENCES daily_records(id) | Foreign key to daily_records table |
| `type` | TEXT | NOT NULL | Entry type (basic_info, session, behavior, state, interaction) |
| `subtype` | TEXT | | Specific subtype of the entry |
| `content` | TEXT | NOT NULL | JSON content of the entry |
| `value_text` | TEXT | | Text value for the entry |
| `value_number` | REAL | | Numeric value for the entry |
| `value_flag` | INTEGER | | Boolean flag for the entry (0 = false, 1 = true) |
| `is_completed` | INTEGER | NOT NULL DEFAULT 0 | Completion status (0 = not completed, 1 = completed) |
| `order` | INTEGER | NOT NULL DEFAULT 0 | Display order of the entry |
| `created_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

## 3. activities

| Field | Data Type | Constraints | Description |
|-------|-----------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Unique identifier (UUID) for the activity |
| `profile_id` | TEXT | NOT NULL REFERENCES profiles(id) | Foreign key to profiles table |
| `type` | TEXT | NOT NULL | Activity type |
| `title` | TEXT | NOT NULL | Activity title |
| `description` | TEXT | | Activity description |
| `start_time` | TIMESTAMP | NOT NULL | Activity start time |
| `end_time` | TIMESTAMP | | Activity end time |
| `duration_minutes` | INTEGER | | Duration in minutes |
| `status` | TEXT | NOT NULL DEFAULT 'planned' | Status (planned, in_progress, completed, cancelled) |
| `source_type` | TEXT | NOT NULL DEFAULT 'standalone' | Source type (daily / standalone) |
| `daily_record_id` | TEXT | REFERENCES daily_records(id) | Foreign key to daily_records table (nullable) |
| `created_by` | TEXT | NOT NULL REFERENCES users(id) | Foreign key to users table |
| `created_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

## Notes

1. **Daily Record Structure**: The `daily_records` table serves as the parent container for all entries related to a specific date, while `daily_record_entries` stores individual items with their specific types and content.

2. **Flexible Entry Types**: The `daily_record_entries` table supports different types of entries (basic_info, session, behavior, state, interaction) with JSON content for flexible data storage.

3. **Activity Tracking**: The `activities` table tracks structured educational activities with timing information and status tracking.

4. **Profile-Centric**: All tables are linked to `profile_id` to maintain the profile-centric architecture.

5. **SQLite Compatibility**: Uses appropriate SQLite data types and constraints for reliable data storage.

6. **Audit Trail**: All tables include `created_at` and `updated_at` timestamps for tracking changes over time.
