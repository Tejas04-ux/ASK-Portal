-- Student Authentication

CREATE TABLE IF NOT EXISTS auth_users (
    student_id BIGINT PRIMARY KEY
        REFERENCES students(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_auth_users_email
ON auth_users (LOWER(email));