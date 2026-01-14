-- ============================================================
-- SEED: Degree Programs, Catalog Years, and Categories
-- ============================================================

-- DEGREE PROGRAMS
INSERT INTO degree_programs (name, code, total_credits)
VALUES
  ('Bachelor of Fine Arts - Graphic Design', 'BFA-GD', 120),
  ('Bachelor of Arts - Design', 'BA-D', 120);

-- CATALOG YEARS
INSERT INTO catalog_years (year, degree_program_id)
VALUES
  (2023, (SELECT id FROM degree_programs WHERE code = 'BFA-GD')),
  (2023, (SELECT id FROM degree_programs WHERE code = 'BA-D'));

-- UNIVERSITY CATEGORIES (Spartan Studies - one instance per year for all degrees)
INSERT INTO university_categories (name, catalog_year, min_credits_required, semester_constraint)
VALUES
  ('Spartan Studies First Year Requirement', 2023, 2, 'first_year'),
  ('Spartan Studies Critical Reading', 2023, 4, NULL),
  ('Spartan Studies Math Requirement', 2023, 4, NULL),
  ('Spartan Studies Digital Literacy Requirement', 2023, 1, NULL),
  ('Spartan Studies Career Readiness', 2023, 0, NULL),
  ('Spartan Studies Writing and Research', 2023, 4, NULL),
  ('Spartan Studies Core Humanities', 2023, 4, NULL),
  ('Spartan Studies Core Social Sciences', 2023, 4, NULL),
  ('Spartan Studies Natural Science Distribution', 2023, 4, NULL),
  ('Spartan Studies Social Science Distribution', 2023, 4, NULL),
  ('Spartan Studies Text-Based Humanities Distribution', 2023, 4, NULL),
  ('Spartan Studies Visual and Performing Arts Distribution', 2023, 4, NULL),
  ('Spartan Studies Culminating Experience', 2023, 4, NULL);

-- DEGREE-SPECIFIC CATEGORIES (BFA-GD)
INSERT INTO degree_categories (name, degree_program_id, catalog_year_id, min_credits_required, semester_constraint)
VALUES
  ('Foundations', (SELECT id FROM degree_programs WHERE code = 'BFA-GD'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BFA-GD')), 18, NULL),
  ('Studio Core', (SELECT id FROM degree_programs WHERE code = 'BFA-GD'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BFA-GD')), 16, NULL),
  ('Art History and Theory', (SELECT id FROM degree_programs WHERE code = 'BFA-GD'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BFA-GD')), 12, NULL),
  ('Graphic Design Core', (SELECT id FROM degree_programs WHERE code = 'BFA-GD'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BFA-GD')), 20, NULL),
  ('Graphic Design Elective', (SELECT id FROM degree_programs WHERE code = 'BFA-GD'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BFA-GD')), 16, NULL),
  ('Capstone', (SELECT id FROM degree_programs WHERE code = 'BFA-GD'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BFA-GD')), 4, NULL);

-- DEGREE-SPECIFIC CATEGORIES (BA-D)
INSERT INTO degree_categories (name, degree_program_id, catalog_year_id, min_credits_required, semester_constraint)
VALUES
  ('Foundations', (SELECT id FROM degree_programs WHERE code = 'BA-D'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BA-D')), 12, NULL),
  ('Design', (SELECT id FROM degree_programs WHERE code = 'BA-D'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BA-D')), 8, NULL),
  ('History and Theory', (SELECT id FROM degree_programs WHERE code = 'BA-D'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BA-D')), 6, NULL),
  ('Graphic Design Elective', (SELECT id FROM degree_programs WHERE code = 'BA-D'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BA-D')), 8, NULL),
  ('Capstone', (SELECT id FROM degree_programs WHERE code = 'BA-D'), (SELECT id FROM catalog_years WHERE year = 2023 AND degree_program_id = (SELECT id FROM degree_programs WHERE code = 'BA-D')), 4, NULL);
