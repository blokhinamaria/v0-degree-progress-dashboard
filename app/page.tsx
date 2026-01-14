"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import DegreeSelector from "@/components/degree-selector"
import CompletedCoursesView from "@/components/completed-courses-view"
import ScheduleGenerator from "@/components/schedule-generator"
import DataImportExport from "@/components/data-import-export"
import CSVImportAdmin from "@/components/csv-import-admin"
import AdminCategoryManager from "@/components/admin-category-manager"
import AdminCourseManager from "@/components/admin-course-manager"

type ViewType = "selector" | "dashboard" | "admin"

export default function Home() {
  const [view, setView] = useState<ViewType>("selector")
  const [selectedDegree, setSelectedDegree] = useState<string | null>(null)
  const [selectedDegreeName, setSelectedDegreeName] = useState<string | null>(null)
  const [selectedCatalogYearId, setSelectedCatalogYearId] = useState<string | null>(null)
  const [selectedCatalogYear, setSelectedCatalogYear] = useState<string | null>(null)
  const [graduationSemester, setGraduationSemester] = useState<string | null>(null)
  const [adminTab, setAdminTab] = useState<"categories" | "courses" | "csv">("categories")
  const [completedCourses, setCompletedCourses] = useState<Set<string>>(new Set())
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set())

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  )

  useEffect(() => {
    const loadCachedData = async () => {
      try {
        const db = await openIndexedDB()
        const cached = await getFromIndexedDB(db, "studentData")
        if (cached) {
          setSelectedDegree(cached.degreeId)
          setSelectedDegreeName(cached.degreeName)
          setSelectedCatalogYearId(cached.catalogYearId)
          setSelectedCatalogYear(cached.catalogYear)
          setGraduationSemester(cached.graduationSemester)
          setView("dashboard")
        }
      } catch (error) {
        console.log("[v0] No cached data found, starting fresh")
      }
    }

    loadCachedData()
  }, [])

  const handleDegreeSelect = async (
    degreeId: string,
    degreeName: string,
    catalogYearId: string,
    catalogYear: string,
    semester: string,
  ) => {
    setSelectedDegree(degreeId)
    setSelectedDegreeName(degreeName)
    setSelectedCatalogYearId(catalogYearId)
    setSelectedCatalogYear(catalogYear)
    setGraduationSemester(semester)
    setView("dashboard")

    try {
      const db = await openIndexedDB()
      await saveToIndexedDB(db, "studentData", {
        degreeId,
        catalogYearId,
        graduationSemester: semester,
        timestamp: new Date().toISOString(),
      })
    } catch (error) {
      console.log("[v0] Error caching data:", error)
    }
  }

  const handleDataImport = (data: any) => {
    setSelectedDegree(data.degreeId)
    setSelectedDegreeName(data.degreeName)
    setSelectedCatalogYearId(data.catalogYearId)
    setSelectedCatalogYear(data.catalogYear)
    setGraduationSemester(data.graduationSemester)
    setView("dashboard")
  }

  const handleCoursesSelected = (courses: string[]) => {
    setSelectedCourses(new Set(courses))
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {view === "selector" ? (
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="w-full max-w-2xl">
            <DegreeSelector onSelect={handleDegreeSelect} supabase={supabase} />
            <div className="mt-8 pt-8 border-t-2 border-foreground flex gap-4">
              <div className="flex-1">
                <DataImportExport mode="import" onImport={handleDataImport} />
              </div>
              <button onClick={() => setView("admin")} className="neo-button-outline text-sm">
                Admin Panel
              </button>
            </div>
          </div>
        </div>
      ) : view === "admin" ? (
        <div className="flex flex-col min-h-screen">
          {/* Admin Header */}
          <header className="border-b-2 border-foreground bg-background p-6">
            <div className="max-w-7xl mx-auto flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold uppercase tracking-wider">Admin Panel</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage degrees, categories, courses, and course scheduling
                </p>
              </div>
              <button onClick={() => setView("selector")} className="neo-button-outline text-sm">
                Back
              </button>
            </div>

            {/* Admin Tab Navigation */}
            <div className="max-w-7xl mx-auto flex gap-2 border-t-2 border-foreground pt-4">
              <button
                onClick={() => setAdminTab("categories")}
                className={`px-4 py-2 font-bold uppercase text-sm tracking-wide border-b-4 ${
                  adminTab === "categories"
                    ? "border-[#d0012b] text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Degree Categories
              </button>
              <button
                onClick={() => setAdminTab("courses")}
                className={`px-4 py-2 font-bold uppercase text-sm tracking-wide border-b-4 ${
                  adminTab === "courses"
                    ? "border-[#d0012b] text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Courses
              </button>
              <button
                onClick={() => setAdminTab("csv")}
                className={`px-4 py-2 font-bold uppercase text-sm tracking-wide border-b-4 ${
                  adminTab === "csv"
                    ? "border-[#d0012b] text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Course Schedule (CSV)
              </button>
            </div>
          </header>

          {/* Admin Content */}
          <div className="flex-1 max-w-7xl mx-auto w-full p-6">
            {adminTab === "categories" ? (
              <div>
                <AdminCategoryManager />
              </div>
            ) : adminTab === "courses" ? (
              <div>
                <AdminCourseManager />
              </div>
            ) : (
              <div>
                <CSVImportAdmin supabase={supabase} />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col min-h-screen">
          {/* Header */}
          <header className="border-b-2 border-foreground bg-background p-6">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold uppercase tracking-wider">Degree Progress</h1>
                <p className="text-sm text-muted-foreground mt-1">Plan your academic path</p>
              </div>
              <button onClick={() => setView("selector")} className="neo-button-outline text-sm">
                Change Degree
              </button>
            </div>
          </header>

          {/* Main Content */}
          <div className="flex-1 max-w-7xl mx-auto w-full p-6">
            <div>
              {/* Completed Courses */}
              <CompletedCoursesView
                degreeId={selectedDegree!}
                degreeName={selectedDegreeName!}
                catalogYearId={selectedCatalogYearId!}
                catalogYear={selectedCatalogYear!}
                supabase={supabase}
                onCoursesSelected={setCompletedCourses}
              />
            </div>

            {/* Schedule Generator */}
            <div className="mt-8">
              <ScheduleGenerator
                catalogYearId={selectedCatalogYearId!}
                graduationSemester={graduationSemester!}
                degreeId={selectedDegree!}
                degreeName={selectedDegreeName!}
                selectedCourses={completedCourses}
                supabase={supabase}
              />
            </div>

            {/* Export Data */}
            <div className="mt-8 pt-8 border-t-2 border-foreground">
              <DataImportExport
                mode="export"
                degreeId={selectedDegree}
                catalogYearId={selectedCatalogYearId}
                graduationSemester={graduationSemester}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function openIndexedDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("degreeProgressDB", 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains("studentData")) {
        db.createObjectStore("studentData", { keyPath: "id" })
      }
      if (!db.objectStoreNames.contains("completedCourses")) {
        db.createObjectStore("completedCourses", { keyPath: "id", autoIncrement: true })
      }
      if (!db.objectStoreNames.contains("plannedSchedules")) {
        db.createObjectStore("plannedSchedules", { keyPath: "id", autoIncrement: true })
      }
    }
  })
}

export async function saveToIndexedDB(db: IDBDatabase, storeName: string, data: any): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], "readwrite")
    const store = transaction.objectStore(storeName)
    const request = store.put({ ...data, id: data.id || Math.random() })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

export async function getFromIndexedDB(db: IDBDatabase, storeName: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], "readonly")
    const store = transaction.objectStore(storeName)
    const request = store.getAll()
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result[0])
  })
}
