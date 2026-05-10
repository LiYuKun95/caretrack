# Core Tables Detailed Schema

## 1. profiles

| Field | Data Type | Constraints | Description |
|-------|-----------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Unique identifier (UUID) for the profile |
| `name` | TEXT | NOT NULL | Profile name |
| `description` | TEXT | | Profile description |
| `status` | TEXT | NOT NULL DEFAULT 'active' | Profile status (active, inactive, archived) |
| `metadata` | TEXT | | JSON metadata for additional profile information |
| `created_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

## 2. users

| Field | Data Type | Constraints | Description |
|-------|-----------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Unique identifier (UUID) for the user |
| `name` | TEXT | NOT NULL | User name |
| `email` | TEXT | NOT NULL UNIQUE | User email address |
| `current_role` | TEXT | | Current user role name |
| `created_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

## 3. user_profile_roles

| Field | Data Type | Constraints | Description |
|-------|-----------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Unique identifier (UUID) for the user-role association |
| `user_id` | TEXT | NOT NULL REFERENCES users(id) | Foreign key to users table |
| `role_id` | TEXT | NOT NULL REFERENCES roles(id) | Foreign key to roles table |
| `profile_id` | TEXT | NOT NULL REFERENCES profiles(id) | Foreign key to profiles table |
| `assigned_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Timestamp when role was assigned |
| `expires_at` | TIMESTAMP | | Optional expiration timestamp for the role assignment |
| `created_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | NOT NULL DEFAULT CURRENT_TIMESTAMP | Last update timestamp |

## Notes

1. **Central Profile Structure**: The `profiles` table is the central entity, with all relationships using `profile_id`.

2. **SQLite Constraints**: 
   - Foreign key constraints are defined to maintain referential integrity
   - NOT NULL constraints ensure essential fields are always populated
   - UNIQUE constraint on user email prevents duplicate accounts
   - DEFAULT values provide sensible defaults where appropriate

3. **Practical Design**: The schema is kept simple with only necessary fields, while maintaining flexibility through the metadata JSON field in profiles.

4. **Relationship Management**: The `user_profile_roles` table handles the many-to-many relationship between users and profiles, allowing multiple users to access multiple profiles with different roles.
