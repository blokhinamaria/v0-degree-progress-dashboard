-- ============================================================
-- MAP COURSES TO CATEGORIES
-- Populates the course_fulfills_category table
-- ============================================================

-- Get the year from the first catalog year (should be 2023)
-- For now, we'll use 2023 as the default year

-- Helper: Map each Spartan Studies course to its university category
-- These are courses that fulfill Spartan Studies requirements

-- Math Requirement
INSERT INTO course_fulfills_category (course_id, university_category_id, year)
SELECT c.id, uc.id, 2023
FROM courses c
JOIN catalog_years cy ON c.catalog_year_id = cy.id
JOIN university_categories uc ON uc.catalog_year = cy.year AND uc.name = 'Spartan Studies Math Requirement'
WHERE c.code = 'MAT 150' AND cy.year = 2023
ON CONFLICT DO NOTHING;

-- Writing Requirement (AWR 101 and AWR 201 fulfill writing)
INSERT INTO course_fulfills_category (course_id, university_category_id, year)
SELECT c.id, uc.id, 2023
FROM courses c
JOIN catalog_years cy ON c.catalog_year_id = cy.id
JOIN university_categories uc ON uc.catalog_year = cy.year AND uc.name = 'Spartan Studies Writing Requirement'
WHERE c.code IN ('AWR 101', 'AWR 201') AND cy.year = 2023
ON CONFLICT DO NOTHING;

-- Critical Reading (UTLIT courses fulfill critical reading)
INSERT INTO course_fulfills_category (course_id, university_category_id, year)
SELECT c.id, uc.id, 2023
FROM courses c
JOIN catalog_years cy ON c.catalog_year_id = cy.id
JOIN university_categories uc ON uc.catalog_year = cy.year AND uc.name = 'Spartan Studies Critical Reading'
WHERE c.code LIKE 'UTLIT%' AND cy.year = 2023
ON CONFLICT DO NOTHING;

-- Global Awareness (UTLIT, UTPHL, UTJOU, UTSPT, UTWGS fulfill global awareness)
INSERT INTO course_fulfills_category (course_id, university_category_id, year)
SELECT c.id, uc.id, 2023
FROM courses c
JOIN catalog_years cy ON c.catalog_year_id = cy.id
JOIN university_categories uc ON uc.catalog_year = cy.year AND uc.name = 'Spartan Studies Global Awareness'
WHERE (c.code LIKE 'UTLIT%' OR c.code LIKE 'UTPHL%' OR c.code LIKE 'UTJOU%' OR c.code LIKE 'UTSPT%' OR c.code LIKE 'UTWGS%') AND cy.year = 2023
ON CONFLICT DO NOTHING;

-- Diversity Requirement (UTWGS, UTCRM, UTPSY fulfill diversity)
INSERT INTO course_fulfills_category (course_id, university_category_id, year)
SELECT c.id, uc.id, 2023
FROM courses c
JOIN catalog_years cy ON c.catalog_year_id = cy.id
JOIN university_categories uc ON uc.catalog_year = cy.year AND uc.name = 'Spartan Studies Diversity Requirement'
WHERE (c.code LIKE 'UTWGS%' OR c.code LIKE 'UTCRM%' OR c.code LIKE 'UTPSY%') AND cy.year = 2023
ON CONFLICT DO NOTHING;

-- First Year Requirement (AWR 101 fulfills first year requirement)
INSERT INTO course_fulfills_category (course_id, university_category_id, year)
SELECT c.id, uc.id, 2023
FROM courses c
JOIN catalog_years cy ON c.catalog_year_id = cy.id
JOIN university_categories uc ON uc.catalog_year = cy.year AND uc.name = 'Spartan Studies First Year Requirement'
WHERE c.code = 'AWR 101' AND cy.year = 2023
ON CONFLICT DO NOTHING;

-- For degree-specific categories, we need to know which degree the courses belong to
-- For now, we'll map key courses to the Design degree categories (BA-D)
-- These are illustrative mappings - adjust based on your actual degree requirements

-- Map core design courses to degree categories
-- Example: Design Studio courses map to "Studio Core" category

INSERT INTO course_fulfills_category (course_id, degree_category_id, year)
SELECT c.id, dc.id, 2023
FROM courses c
JOIN catalog_years cy ON c.catalog_year_id = cy.id
JOIN degree_categories dc ON dc.catalog_year_id = cy.id AND dc.name = 'Foundations'
WHERE (c.code LIKE 'DES%' OR c.code LIKE 'ART%' OR c.code LIKE 'FODN%') AND cy.year = 2023
ON CONFLICT DO NOTHING;
