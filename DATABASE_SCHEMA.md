# Database Schema Documentation

## Overview

The database is split into three logical sections:

### 1. Core Schema (`01_core_schema.sql`)
Contains degree programs, courses, categories, and scheduling information.

### 2. Student Schema (`02_student_schema.sql`)
Contains student progress tracking (for future server-based auth). Currently, all student data is stored in **IndexedDB (browser)** instead.

### 3. Seed Data (`03_seed_categories.sql`)
Pre-populated categories only (no courses). Add courses as needed.

---

## Key Tables

### University-Wide Categories
**Table**: `university_categories`
- Applies to ALL degrees
- Examples: Spartan Studies, General Education
- Data: Name, description, category type

**Example**: 
- "Spartan Studies First Year Requirement" (3 credits minimum)
- "Spartan Studies Critical Reading" (3 credits minimum)

### Degree-Specific Categories
**Table**: `degree_categories`
- Specific to a degree program
- Examples: "Foundations", "Studio Core", "Graphic Design Elective"
- Can be reused across different degrees with different credit requirements

**Example**:
- BFA-GD requires "Foundations" (18 credits)
- BA-D requires "Foundations" (12 credits)

### Category Requirements
**Table**: `category_requirements`
- Links degree programs to categories they require
- Specifies minimum credits and semester constraints

**Example**:
- BFA-GD → requires 18 credits of "Foundations"
- BA-D → requires 12 credits of "Foundations"

### Courses
**Table**: `courses`
- Specific to a catalog year
- Examples: CS101, GD201, etc.
- Not seeded; add as needed per year

### Course to Category Mapping
**Table**: `course_fulfills_category`
- Links courses to the categories they fulfill
- A course can fulfill multiple categories

**Example**:
- Course CS101 fulfills → "Spartan Studies Critical Reading" 
- Course CS101 also fulfills → "Spartan Studies Quantitative Literacy"

### Course Schedule
**Table**: `course_schedules`
- When/where courses are offered
- Populated via CSV upload
- Contains: section, semester, year, times, room, instructor, capacity

---

## Data Population Flow

1. **University Admin**
   - Adds degree programs (once)
   - Adds catalog years (yearly)
   - Adds university-wide categories (rarely changes)

2. **Degree Admin**
   - Links categories to degrees (in `category_requirements`)
   - Sets credit minimums for each category-degree combo

3. **Course Admin**
   - Adds courses to each catalog year
   - Links courses to categories via `course_fulfills_category`
   - Adds prerequisite relationships

4. **Schedule Admin**
   - Uploads CSV with course availability (times, rooms, instructors)

---

## Current Seed Data

✅ **Populated**:
- 3 Degree Programs (BFA-GD, BA-D, BS-CS)
- 1 Catalog Year (2023) for each
- 6 University Categories (Spartan Studies variants)
- 8 Degree-Specific Categories (Foundations, Studio Core, etc.)
- Category requirements linking degrees to categories

❌ **NOT Populated** (Add as needed):
- Courses
- Course prerequisites
- Course schedules (via CSV upload)
- Course-to-category mappings

---

## How to Add New Data

### Add a Degree Program
\`\`\`sql
INSERT INTO degree_programs (name, code, total_credits)
VALUES ('Bachelor of Science - Engineering', 'BS-ENG', 130);
\`\`\`

### Add a Catalog Year
\`\`\`sql
INSERT INTO catalog_years (year, degree_program_id, description)
VALUES (2024, (SELECT id FROM degree_programs WHERE code = 'BS-ENG'), 'Academic Year 2024-2025');
\`\`\`

### Link Category to Degree
\`\`\`sql
INSERT INTO category_requirements (degree_program_id, category_id, category_type, min_credits_required)
VALUES (
  (SELECT id FROM degree_programs WHERE code = 'BS-ENG'),
  (SELECT id FROM degree_categories WHERE name = 'Foundations'),
  'degree',
  18
);
\`\`\`

### Add Courses
Use the admin panel UI or SQL:
\`\`\`sql
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES ('CS101', 'Intro to CS', 3, (SELECT id FROM catalog_years WHERE year = 2023));
\`\`\`

---

## Student Data Storage

**All student data is stored in IndexedDB (browser)**, NOT in database:
- Completed courses
- Planned schedules  
- Progress tracking
- Export/import files

When authentication is added, student data can be migrated to `student_progress` table.
