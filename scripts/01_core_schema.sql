-- ============================================================
-- CORE SCHEMA: Degree Programs, Categories, and Courses
-- ============================================================

-- Degree Programs (e.g., Computer Science, BFA Graphic Design)
CREATE TABLE degree_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  total_credits INTEGER DEFAULT 124,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Catalog Years (specific year + degree program combination)
CREATE TABLE catalog_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INTEGER NOT NULL,
  degree_program_id UUID NOT NULL REFERENCES degree_programs(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(year, degree_program_id)
);

-- ============================================================
-- UNIVERSITY CATEGORIES (Spartan Studies - apply to all degrees)
-- ============================================================
CREATE TABLE university_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  catalog_year INTEGER NOT NULL,
  min_credits_required INTEGER DEFAULT 4,
  semester_constraint TEXT, -- 'first_year', 'any', null for no constraint
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- DEGREE CATEGORIES (Degree-specific like Foundations, Studio Core)
-- ============================================================
CREATE TABLE degree_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  degree_program_id UUID NOT NULL REFERENCES degree_programs(id) ON DELETE CASCADE,
  catalog_year_id UUID NOT NULL REFERENCES catalog_years(id) ON DELETE CASCADE,
  min_credits_required INTEGER DEFAULT 4,
  semester_constraint TEXT, -- 'first_year', 'any', null for no constraint
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- COURSES
-- ============================================================
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  credits INTEGER NOT NULL,
  catalog_year_id UUID NOT NULL REFERENCES catalog_years(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(code, catalog_year_id)
);

-- ============================================================
-- COURSE PREREQUISITES
-- ============================================================
-- Updated to support both course and category prerequisites using polymorphic approach
CREATE TABLE course_prerequisites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  prerequisite_course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  prerequisite_university_category_id UUID REFERENCES university_categories(id) ON DELETE CASCADE,
  prerequisite_degree_category_id UUID REFERENCES degree_categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(course_id, prerequisite_course_id),
  UNIQUE(course_id, prerequisite_university_category_id),
  UNIQUE(course_id, prerequisite_degree_category_id)
);

-- ============================================================
-- COURSE TO CATEGORY MAPPING
-- Links courses to categories (both university and degree-specific)
-- Consolidated two mapping tables into one with year column
-- ============================================================
CREATE TABLE course_fulfills_category (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  university_category_id UUID REFERENCES university_categories(id) ON DELETE CASCADE,
  degree_category_id UUID REFERENCES degree_categories(id) ON DELETE CASCADE,
  year INTEGER NOT NULL, -- Catalog year this fulfillment applies to
  created_at TIMESTAMP DEFAULT NOW(),
  -- Ensure either university_category_id or degree_category_id is set, but not both
  UNIQUE(course_id, university_category_id, year),
  UNIQUE(course_id, degree_category_id, year)
);

-- ============================================================
-- COURSE SCHEDULE (University course offerings)
-- Lists when/where courses are offered
-- ============================================================
CREATE TABLE course_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  section TEXT NOT NULL,
  semester TEXT NOT NULL, -- 'Fall', 'Spring', 'Summer'
  year INTEGER NOT NULL,
  start_time TIME,
  end_time TIME,
  day_of_week TEXT, -- 'MWF', 'TR', etc.
  room_number TEXT,
  instructor TEXT,
  capacity INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
