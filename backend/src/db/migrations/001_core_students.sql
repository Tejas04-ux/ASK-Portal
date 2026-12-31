-- =====================================================================
-- Migration: 001_core_students.sql
-- Owner:     Vaibhav (Database Lead)
-- Purpose:   Master student identity, 1:1 personal details,
--            1:1 preferences, and student professional links.
-- Database:  PostgreSQL
-- =====================================================================

-- 1. Master Students Table
CREATE TABLE IF NOT EXISTS students (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    university_id       VARCHAR(50)  NOT NULL UNIQUE,
    enrollment_number   VARCHAR(50)  NOT NULL UNIQUE,
    official_email      VARCHAR(255) NOT NULL UNIQUE,
    full_name           VARCHAR(150) NOT NULL,
    program             VARCHAR(100) NOT NULL,
    admission_year      SMALLINT     NOT NULL CHECK (admission_year >= 2000 AND admission_year <= 2100),
    graduation_year     SMALLINT     NOT NULL CHECK (graduation_year >= admission_year),
    academic_year       SMALLINT     NOT NULL CHECK (academic_year BETWEEN 1 AND 6),
    semester            SMALLINT     NOT NULL CHECK (semester BETWEEN 1 AND 12),
    division            VARCHAR(20),
    roll_number         VARCHAR(30),
    status              VARCHAR(30)  NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'graduated', 'inactive', 'suspended')),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 2. Student Personal Details (1:1 with students)
-- Private by default: NEVER expose date_of_birth, address, blood_group,
-- or private contact details in the public Digital Portfolio API.
CREATE TABLE IF NOT EXISTS student_personal_details (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id          BIGINT       NOT NULL UNIQUE REFERENCES students(id) ON DELETE CASCADE,
    phone_number        VARCHAR(20),
    alternate_email     VARCHAR(255),
    date_of_birth       DATE,
    blood_group         VARCHAR(10),
    address             TEXT,
    biography           TEXT,
    career_objective    TEXT,
    hobbies             TEXT,
    interests           TEXT,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 3. Student Career Preferences (1:1 with students)
CREATE TABLE IF NOT EXISTS student_preferences (
    id                      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id              BIGINT       NOT NULL UNIQUE REFERENCES students(id) ON DELETE CASCADE,
    target_role             VARCHAR(150),
    preferred_industry      VARCHAR(150),
    preferred_locations     TEXT,
    open_to_relocation      BOOLEAN      NOT NULL DEFAULT FALSE,
    expected_salary_min     NUMERIC(12, 2),
    expected_salary_max     NUMERIC(12, 2),
    employment_type         VARCHAR(50),
    interested_in_higher_studies  BOOLEAN NOT NULL DEFAULT FALSE,
    interested_in_entrepreneurship BOOLEAN NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CHECK (
        expected_salary_max IS NULL
        OR expected_salary_min IS NULL
        OR expected_salary_max >= expected_salary_min
    )
);

-- 4. Student Professional Links (1:M with students)
CREATE TABLE IF NOT EXISTS student_links (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id          BIGINT       NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    label               VARCHAR(100) NOT NULL, -- e.g., GitHub, LinkedIn, Portfolio
    url                 TEXT         NOT NULL,
    display_order       SMALLINT     NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_links_student_id
    ON student_links(student_id);