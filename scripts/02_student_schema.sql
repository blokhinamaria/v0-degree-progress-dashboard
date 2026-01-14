-- ============================================================
-- STUDENT PROGRESS & COMPLETED COURSES
-- ============================================================

CREATE TABLE completed_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL, -- In future, link to auth user
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  grade TEXT NOT NULL,
  semester_taken TEXT, -- e.g., "Fall 2023", "Spring 2024"
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- UNIVERSITY COURSE SCHEDULE
-- Available courses with times/sections
-- ============================================================

CREATE TABLE university_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  section TEXT,
  instructor TEXT,
  semester TEXT, -- e.g., "Spring 2025"
  year INTEGER,
  start_time TIME,
  end_time TIME,
  day_of_week TEXT, -- "MWF", "TR", etc.
  room_number TEXT,
  capacity INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- STUDENT PLANNED SCHEDULE
-- ============================================================

CREATE TABLE student_planned_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL, -- In future, link to auth user
  catalog_year_id UUID NOT NULL REFERENCES catalog_years(id) ON DELETE CASCADE,
  semester TEXT, -- e.g., "Fall 2024"
  courses UUID[] NOT NULL DEFAULT '{}', -- Array of course IDs planned for this semester
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
