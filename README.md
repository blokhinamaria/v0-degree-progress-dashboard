<div align="center">

# Degree Progress Dashboard

**A comprehensive academic planning tool for tracking degree requirements and generating semester schedules**

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/blokhinamarias-projects/v0-degree-progress-dashboard)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0-black?style=for-the-badge)](https://v0.app/chat/oh9q6Uvlvn9)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3FCF8E?style=for-the-badge&logo=supabase)](https://supabase.com)

</div>

---

## Overview

The **Degree Progress Dashboard** helps students track their academic journey by visualizing completed courses, monitoring category requirements, and automatically generating semester plans based on remaining credits. Built with Next.js and Supabase, it provides a neobrutalist-styled interface for easy navigation and progress tracking.

---

## Project Structure

```
degree-progress-dashboard/
│
├── 📁 app/                          # Next.js App Router
│   ├── 📄 page.tsx                  # Main application entry point
│   ├── 📄 layout.tsx                # Root layout with theme support
│   └── 📄 globals.css               # Global styles & design tokens
│
├── 📁 components/                   # React Components
│   ├── 🎓 degree-selector.tsx       # Degree & catalog year selection
│   ├── 📊 completed-courses-view.tsx # Course tracking & progress display
│   ├── 📅 schedule-generator.tsx    # Automatic semester planning
│   ├── 💾 data-import-export.tsx    # JSON backup/restore functionality
│   ├── 🔧 admin-category-manager.tsx # Admin: manage categories
│   ├── 📚 admin-course-manager.tsx  # Admin: manage courses
│   ├── 📤 csv-import-admin.tsx      # Admin: CSV schedule import
│   └── 🌓 theme-provider.tsx        # Dark/light theme support
│
├── 📁 scripts/                      # Database Setup (SQL)
│   ├── 01_core_schema.sql           # Degrees, courses, categories
│   ├── 02_student_schema.sql        # Student progress tables
│   ├── 03_seed_categories.sql       # Pre-populated categories
│   ├── 04_seed_courses.sql          # Sample course data
│   └── 05_seed_course_fulfillments.sql # Course-category mappings
│
├── 📁 lib/                          # Utilities
│   └── utils.ts                     # Helper functions (cn, etc.)
│
└── 📁 public/                       # Static Assets
    └── icons & images
```

---

## Features at a Glance

| Feature | Description |
|---------|-------------|
| **Degree Selection** | Choose from multiple degree programs with catalog year support |
| **Progress Tracking** | Visual progress bars for each requirement category |
| **Course Search** | Find courses by code or title with instant filtering |
| **Smart Schedule Generation** | Automatically distributes remaining credits across semesters |
| **Data Portability** | Export/import progress as JSON for backup or transfer |
| **Admin Panel** | Manage degrees, categories, courses, and schedules |
| **Dark Mode** | Full theme support with system preference detection |

---

## Detailed Feature Breakdown

### 1. Degree Selection

The entry point for all users. Select your degree program and catalog year to load the appropriate requirements.

- **Multi-degree support**: BFA Graphic Design, BA Design, BS Computer Science, and more
- **Catalog year tracking**: Requirements may change year-to-year; select the year you enrolled
- **Graduation target**: Set your expected graduation semester for schedule planning

---

### 2. Completed Courses Tracking

Mark courses you've already completed to see your progress toward degree requirements.

**Two ways to add courses:**
- **Search**: Type a course code (e.g., `CS101`) or title to find and select courses
- **Browse by Category**: Expand requirement categories to see all fulfilling courses

**Progress visualization:**
- Color-coded categories: `Green` = Complete | `Yellow` = Partial | `Red` = Not Started
- Real-time credit counting per category
- Overall degree completion percentage

---

### 3. Schedule Generator

Automatically creates a semester-by-semester plan based on your remaining requirements.

**How it works:**
1. Analyzes unfulfilled category requirements
2. Distributes credits across semesters (default: 16 credits/semester)
3. Balances university-wide (Spartan Studies) and degree-specific requirements
4. Allows manual adjustments: swap categories, select specific courses, remove allocations

**Features:**
- Drag-and-drop category reordering
- Course selection within each allocation
- Credit tracking per semester
- Remaining requirements sidebar

---

### 4. Data Import/Export

Never lose your progress. Export your degree selection and settings as JSON.

- **Export**: Downloads a timestamped `.json` file with your configuration
- **Import**: Restore from any previously exported file
- **Version compatibility**: Built-in version checking for future migrations

---

### 5. Admin Panel

Administrative tools for managing the academic data that powers the dashboard.

#### Categories Tab
- Create university-wide categories (e.g., Spartan Studies)
- Create degree-specific categories (e.g., Foundations, Studio Core)
- Attach categories to degrees with credit requirements

#### Courses Tab
- Add courses with code, title, and credits
- Link courses to categories they fulfill
- Manage prerequisite relationships

#### CSV Import Tab
- Bulk import course schedules from CSV files
- Fields: section, semester, year, times, room, instructor, capacity
- Perfect for importing data from university registrar systems

---

### 6. Database Architecture

The app uses Supabase (PostgreSQL) with a well-structured schema:

```
┌─────────────────────┐     ┌─────────────────────┐
│  degree_programs    │────▶│   catalog_years     │
└─────────────────────┘     └─────────────────────┘
         │                           │
         ▼                           ▼
┌─────────────────────┐     ┌─────────────────────┐
│ degree_categories   │     │      courses        │
└─────────────────────┘     └─────────────────────┘
         │                           │
         └───────────┬───────────────┘
                     ▼
         ┌─────────────────────┐
         │course_fulfills_category│
         └─────────────────────┘

┌─────────────────────┐
│university_categories│  (Spartan Studies, Gen Ed)
└─────────────────────┘
```

**Key relationships:**
- Degrees → Catalog Years → Courses
- Categories can be university-wide OR degree-specific
- Courses can fulfill multiple categories

---

### 7. Local Storage Strategy

Student progress is stored locally using **IndexedDB** for privacy and offline access:

| Store | Purpose |
|-------|---------|
| `studentData` | Selected degree, catalog year, graduation target |
| `completedCourses` | List of marked-complete course IDs |
| `plannedSchedules` | Generated semester allocations |

> **Note**: When authentication is implemented, student data can migrate to Supabase's `student_progress` table.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router) |
| **Database** | Supabase (PostgreSQL) |
| **Styling** | Tailwind CSS v4 + Custom Design Tokens |
| **State** | React Hooks + IndexedDB |
| **Deployment** | Vercel |

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Supabase account

### Installation

```bash
# Clone the repository
git clone https://github.com/blokhinamaria/v0-degree-progress-dashboard.git
cd v0-degree-progress-dashboard

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Add your Supabase URL and anon key

# Run database migrations (in Supabase SQL editor)
# Execute scripts in order: 01 → 02 → 03 → 04 → 05

# Start development server
pnpm dev
```

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Links

- **Live App**: [vercel.com/blokhinamarias-projects/v0-degree-progress-dashboard](https://vercel.com/blokhinamarias-projects/v0-degree-progress-dashboard)
- **v0 Chat**: [v0.app/chat/oh9q6Uvlvn9](https://v0.app/chat/oh9q6Uvlvn9)
- **Database Schema**: See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for detailed documentation

---

<div align="center">

**Built with [v0.app](https://v0.app)** | **Deployed on [Vercel](https://vercel.com)**

</div>
