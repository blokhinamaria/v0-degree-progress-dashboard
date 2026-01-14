-- ============================================================
-- COURSE DATA SEEDING
-- Inserts all courses with their category mappings and prerequisites
-- ============================================================

-- First, let's get the catalog year ID for 2023 (we'll use this for all courses)
-- and establish the course data with prerequisites

-- Helper: Create a temporary mapping of prerequisite course codes to their IDs
-- (We'll insert courses in dependency order: foundational courses first)

-- STEP 1: Insert foundational prerequisite courses first
-- Removed semester_offered and is_flexible columns - not in courses table
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES
  -- Math prerequisites
  ('MAT 150', 'Mathematics', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('AWR 101', 'Academic Writing', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('AWR 201', 'Advanced Academic Writing', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1))
ON CONFLICT (code, catalog_year_id) DO NOTHING;

-- STEP 2: Insert SS Core Humanities courses (all have AWR 201 prerequisite)
-- Removed semester_offered and is_flexible columns
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES
  ('UTFMX 200', 'The World Image', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTJOU 280', 'Crafting Stories for Social Impact: Climate Crisis in Focus', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTLIT 200', 'Global Medical Stories', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTLIT 201', 'Global Cities and Migrant Narratives', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTLIT 202', 'Adaptations across the Globe', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTLIT 203', 'Cultural Responses to Environment Crisis', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTLIT 204', 'Banned Books', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTMUS 200', 'United We Stand: Music, Protest, and Social Change in the Twentieth Century', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTPHL 200', 'Moral Debates: Local and Global', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTPHL 201', 'What''s Real, How Do We Know and Why Should I Care', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTPHL 202', 'Zen, Yoga, and The Way: Global Philosophy and Local Practice', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTPHL 203', 'Philosophy and Hip Hop', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTSPT 200', 'Myths and Realities of the New World Encounter', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTWGS 200', 'LGBTQ+ Voices', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1))
ON CONFLICT (code, catalog_year_id) DO NOTHING;

-- STEP 3: Insert Core Social Science courses (all have AWR 201 prerequisite)
-- Removed semester_offered and is_flexible columns
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES
  ('UTCRM 255', 'Current Issues in Criminology and Criminal Justice', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTHIS 207', 'Cities and Global Connections', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTHIS 208', 'Wars and Revolutions in the Modern World', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTPSC 200', 'Politics and Society', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTPSY 209', 'Psychology in Everyday Life', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTSOC 222', 'Tampa Bay as a Sociological Laboratory', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTSOC 225', 'Sociology and Sustainability', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTSOC 266', 'Witches, Satanists, and Atheists: The Decline of Religion in America', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('UTSPE 213', 'The Dark Side of Interpersonal Communication', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1))
ON CONFLICT (code, catalog_year_id) DO NOTHING;

-- STEP 4: Insert Spartan Studies Natural Science Distribution courses
-- Removed semester_offered and is_flexible columns
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES
  ('AST 126', 'Introduction to Astronomy', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('BIO 124', 'Biological Science', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('BIO 132', 'Biogeography and Biomes', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('BIO 183', 'Microbiology for Allied Health Majors', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHE 124', 'Chemistry and Crime', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHE 126', 'Chemistry and Society', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHE 127', 'The Chemistry of Cooking', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHE 150', 'Chemistry for Health Care Professions', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ENS 112', 'Environmental Science', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ENS 135', 'Biodiversity Conservation', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ENS 137', 'Sustainability in Cities', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ENS 150', 'Physical Geology', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ENS 198', 'Introduction to Environmental Studies I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('MAR 126', 'Marine Biology', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('PHY 125', 'Physics for the Modern World', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1))
ON CONFLICT (code, catalog_year_id) DO NOTHING;

-- STEP 5: Insert Spartan Studies Social Science Distribution courses
-- Removed semester_offered and is_flexible columns
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES
  ('COM 224', 'Media and Society', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CRM 101', 'Introduction to Criminology', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CRM 102', 'Introduction to Criminal Justice', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ECO 204', 'Principles of Microeconomics', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('GEO 102', 'World Regional Geography', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('GEO 240', 'Cultural Geography', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 102', 'World History to 1500', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 103', 'World History 1500 to Present', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 122', 'United States History to 1877', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 123', 'The United States Since 1877', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 128', 'History of the Islamic World', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 204', 'Twentieth Century Europe', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 205', 'Native American Histories: Colonialism and Resistance', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 206', 'Slavery and Racism in the Early Americas: A Comparative Perspective', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 212', 'Witchcraft and Magic in the Early Modern Atlantic World', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 217', 'China''s Centuries of War and Revolution: Since 1800', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 220', 'Introduction to African History', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 221', 'Japan''s Modern Centuries', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 225', 'The Age of the Civil War', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 227', 'China and the World to 1800', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 228', 'Traditional Japan', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 229', 'History of Sexuality', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 236', 'Latin America', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 256', 'The Era of World War I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 257', 'The Era of World War II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('HIS 275', 'The Civil Rights Movement', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('PSC 100', 'Introduction to Government and World Affairs', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('PSC 101', 'Introduction to American Government', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('PSC 102', 'Introduction to International Relations', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('PSY 101', 'General Psychology', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('SOC 100', 'Introduction to Sociology', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('SOC 102', 'Contemporary Issues and Social Solutions', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('SOC 202', 'Marriages and Families', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('SOC 205', 'Medical Sociology', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('SOC 215', 'Sociology of Sexualities', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('SOC 240', 'Sociology of Childhood', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1))
ON CONFLICT (code, catalog_year_id) DO NOTHING;

-- STEP 6: Insert Text-Based Humanities Courses
-- Removed semester_offered and is_flexible columns
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES
  ('ART 225', 'Art History Methods & Inquiry', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 244', 'Introduction to Museum Studies', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 268', 'Global Art Histories I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 269', 'Global Art Histories II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 271', 'Art, Culture, Place', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 282', 'Artistic Networks', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ASL 101', 'Basic American Sign Language I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ASL 102', 'Basic American Sign Language II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHI 101', 'Elementary Chinese I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHI 102', 'Elementary Chinese II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHI 201', 'Intermediate Chinese I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('CHI 202', 'Intermediate Chinese II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('COM 232', 'Visual Literacy', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('COM 260', 'American Cinema', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('COM 261', 'World Cinema', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('DAN 201', 'Dance History', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ENG 260', 'Topics in English', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('FMX 201', 'World Animation', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('FMX 211', 'Media Arts: History and Theory', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('FMX 240', 'Screenwriting Fundamentals', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('FRE 101', 'Elementary French I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('FRE 102', 'Elementary French II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('FRE 201', 'Intermediate French I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('FRE 202', 'Intermediate French II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('GER 101', 'Elementary German I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('GER 102', 'Elementary German II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('GER 201', 'Intermediate German I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('GER 202', 'Intermediate German II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ITA 101', 'Elementary Italian I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ITA 102', 'Elementary Italian II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ITA 201', 'Intermediate Italian I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ITA 202', 'Intermediate Italian II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('JPN 101', 'Elementary Japanese I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('JPN 102', 'Elementary Japanese II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('JPN 201', 'Intermediate Japanese I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('JPN 202', 'Intermediate Japanese II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIN 210', 'Basic Linguistics', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 117', 'War in Literature and Film', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 120', 'Introduction to Literary Studies', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 126', 'Literature and Film Classics', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 140', 'Introduction to the Novel', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 150', 'Introduction to Poetry', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 171', 'Topics in Literature', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 200', 'Introduction to Shakespeare', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 201', 'World Literature I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 202', 'World Literature II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 206', 'British Literature I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 207', 'British Literature II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 208', 'American Literature I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 209', 'American Literature II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 210', 'African American Literature', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 214', 'Introduction to Literary Theory', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 221', 'Foodways: Literature, Food, and Culture', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 222', 'Rebellions, Revolution, and Reform', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 229', 'Contemporary African Literature', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 233', 'Trauma Narratives: Africa', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 238', 'Women''s Literature', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 240', 'Contemporary Themes: Memoir', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 251', 'Literary History I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 252', 'Literary History II', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 257', 'The Contemporary Novel', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 265', 'History of the English Language', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 270', 'Topics in Literature', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 280', 'Flashpoints', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 281', 'Identity and Difference', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('LIT 285', 'Topics in Drama', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1))
ON CONFLICT (code, catalog_year_id) DO NOTHING;

-- STEP 7: Insert Spartan Studies Visual and Performing Arts courses
-- Removed semester_offered and is_flexible columns - not in courses table
INSERT INTO courses (code, title, credits, catalog_year_id)
VALUES
  ('ART 201', 'Introduction to Painting', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 208', 'Darkroom Photography', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 209', 'Figure Drawing', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 218', 'Digital Photography', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 231', 'Relief Printmaking', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 232', 'Intaglio Printmaking', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 233', 'Experimental Printmaking', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 234', 'Digital Printmaking', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 235', 'Screenprinting', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 251', 'Mixed-Media Painting I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 252', 'Experimental Painting I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 261', 'Sculpture Mold-Making and Casting I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)),
  ('ART 262', 'Experimental Sculpture I', 4, (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1))
ON CONFLICT (code, catalog_year_id) DO NOTHING;

-- STEP 8: Add prerequisites for courses
-- SS Core Humanities prerequisites (all have AWR 201)
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = 'AWR 201' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('UTFMX 200', 'UTJOU 280', 'UTLIT 200', 'UTLIT 201', 'UTLIT 202', 'UTLIT 203', 'UTLIT 204', 'UTMUS 200', 'UTPHL 200', 'UTPHL 201', 'UTPHL 202', 'UTPHL 203', 'UTSPT 200', 'UTWGS 200')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Core Social Science prerequisites (all have AWR 201)
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = 'AWR 201' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('UTCRM 255', 'UTHIS 207', 'UTHIS 208', 'UTPSC 200', 'UTPSY 209', 'UTSOC 222', 'UTSOC 225', 'UTSOC 266', 'UTSPE 213')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Natural Science prerequisites
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = 'MAT 150' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('AST 126', 'CHE 126', 'CHE 127', 'CHE 150')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Text-Based Humanities prerequisites
-- ASL 102 requires ASL 101
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = 'ASL 101' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code = 'ASL 102' AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Language prerequisites (all language level 2 require level 1)
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = SUBSTRING(c.code FROM 1 FOR 3) || ' 101' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('CHI 102', 'FRE 102', 'GER 102', 'ITA 102', 'JPN 102', 'SPA 102')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Language intermediate level 1 prerequisites
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = SUBSTRING(c.code FROM 1 FOR 3) || ' 102' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('CHI 201', 'FRE 201', 'GER 201', 'ITA 201', 'JPN 201', 'SPA 201')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Language intermediate level 2 prerequisites
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = SUBSTRING(c.code FROM 1 FOR 3) || ' 201' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('CHI 202', 'FRE 202', 'GER 202', 'ITA 202', 'JPN 202', 'SPA 202')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Literature prerequisites (AWR 101)
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = 'AWR 101' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('LIT 120', 'LIT 214', 'LIT 222', 'LIT 251', 'LIT 252', 'LIT 280', 'LIT 281')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;

-- Visual and Performing Arts prerequisites
-- ART 251 and ART 252 require one of: ART 102, ART 104, ART 120, or ART 209
-- Since we only have ART 209, these courses will require ART 209
INSERT INTO course_prerequisites (course_id, prerequisite_course_id)
SELECT c.id, (SELECT id FROM courses WHERE code = 'ART 209' AND catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1) LIMIT 1)
FROM courses c
WHERE c.code IN ('ART 251', 'ART 252')
  AND c.catalog_year_id = (SELECT id FROM catalog_years WHERE year = 2023 LIMIT 1)
ON CONFLICT (course_id, prerequisite_course_id) DO NOTHING;
