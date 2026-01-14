"use client"

import type React from "react"

import { useState, useRef } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"
import Papa from "papaparse"

interface CSVImportAdminProps {
  supabase: SupabaseClient
}

interface CourseRow {
  code: string
  title: string
  section: string
  instructor: string
  semester: string
  year: string
  start_time: string
  end_time: string
  day_of_week: string
  room_number: string
  capacity: string
}

export default function CSVImportAdmin({ supabase }: CSVImportAdminProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [preview, setPreview] = useState<CourseRow[]>([])
  const [catalogYearId, setCatalogYearId] = useState<string>("")

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as CourseRow[]
        setPreview(rows.slice(0, 5)) // Show first 5 rows as preview
        setMessage(null)
      },
      error: (error) => {
        setMessage({ type: "error", text: `CSV parsing error: ${error.message}` })
      },
    })
  }

  const handleImport = async () => {
    if (!fileInputRef.current?.files?.[0] || !catalogYearId) {
      setMessage({ type: "error", text: "Please select a CSV file and catalog year" })
      return
    }

    setLoading(true)

    const file = fileInputRef.current.files[0]

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const rows = results.data as CourseRow[]

          // Step 1: Get or create courses
          const courseMap = new Map<string, string>() // course code -> ID

          for (const row of rows) {
            const courseCode = row.code?.trim()
            if (!courseCode) continue

            // Check if course exists
            const { data: existingCourse, error: fetchError } = await supabase
              .from("courses")
              .select("id")
              .eq("code", courseCode)
              .eq("catalog_year_id", catalogYearId)
              .single()

            if (fetchError && fetchError.code !== "PGRST116") {
              throw fetchError
            }

            if (existingCourse) {
              courseMap.set(courseCode, existingCourse.id)
            } else {
              // Create new course if it doesn't exist
              const { data: newCourse, error: createError } = await supabase
                .from("courses")
                .insert([
                  {
                    code: courseCode,
                    title: row.title || "Unknown Course",
                    credits: 3,
                    semester_offered: row.semester || "Any",
                    is_flexible: true,
                    category_id: null, // Will need to be assigned separately
                    catalog_year_id: catalogYearId,
                  },
                ])
                .select("id")
                .single()

              if (createError) throw createError
              courseMap.set(courseCode, newCourse.id)
            }
          }

          // Step 2: Import university courses
          const universityCoursesToInsert = rows
            .map((row) => {
              const courseId = courseMap.get(row.code?.trim())
              if (!courseId) return null

              return {
                course_id: courseId,
                semester: row.semester || "Spring",
                year: Number.parseInt(row.year) || new Date().getFullYear(),
                section: row.section || "A",
                instructor: row.instructor || "Staff",
                start_time: row.start_time || null,
                end_time: row.end_time || null,
                day_of_week: row.day_of_week || null,
                room_number: row.room_number || null,
                capacity: Number.parseInt(row.capacity) || 30,
                enrolled: 0,
              }
            })
            .filter(Boolean)

          const { error: insertError } = await supabase.from("university_courses").insert(universityCoursesToInsert)

          if (insertError) throw insertError

          setMessage({
            type: "success",
            text: `Successfully imported ${universityCoursesToInsert.length} course offerings!`,
          })
          setPreview([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ""
          }
        } catch (error) {
          console.error("[v0] CSV import error:", error)
          setMessage({
            type: "error",
            text: `Import failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          })
        } finally {
          setLoading(false)
        }
      },
      error: (error) => {
        setMessage({ type: "error", text: `CSV parsing error: ${error.message}` })
        setLoading(false)
      },
    })
  }

  return (
    <div className="space-y-6">
      <div className="neo-card">
        <h2 className="text-2xl font-bold uppercase tracking-wider mb-2">CSV Course Import</h2>
        <p className="text-muted-foreground text-sm">
          Import university course availability data from CSV. Required columns: code, title, section, instructor,
          semester, year, start_time, end_time, day_of_week, room_number, capacity
        </p>
      </div>

      <div className="neo-card space-y-4">
        <div>
          <label className="block text-sm font-bold uppercase tracking-wide mb-2">Catalog Year</label>
          <input
            type="text"
            placeholder="Paste catalog year ID"
            value={catalogYearId}
            onChange={(e) => setCatalogYearId(e.target.value)}
            className="neo-input"
          />
        </div>

        <div>
          <label className="block text-sm font-bold uppercase tracking-wide mb-2">Select CSV File</label>
          <div className="border-2 border-dashed border-foreground p-6 text-center cursor-pointer hover:bg-muted transition-colors">
            <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
            <button onClick={() => fileInputRef.current?.click()} className="neo-button-outline text-sm w-full mb-2">
              Choose File
            </button>
            <p className="text-xs text-muted-foreground">
              {fileInputRef.current?.files?.[0]?.name || "No file selected"}
            </p>
          </div>
        </div>

        {message && (
          <div
            className={`p-4 border-l-4 ${
              message.type === "success"
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-[#d0012b] bg-red-50 text-red-700"
            }`}
          >
            <p className="font-bold text-sm">{message.text}</p>
          </div>
        )}

        {preview.length > 0 && (
          <div>
            <label className="block text-sm font-bold uppercase tracking-wide mb-2">Preview (First 5 rows)</label>
            <div className="border border-foreground overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-foreground bg-muted">
                    <th className="px-3 py-2 text-left font-bold">Code</th>
                    <th className="px-3 py-2 text-left font-bold">Title</th>
                    <th className="px-3 py-2 text-left font-bold">Section</th>
                    <th className="px-3 py-2 text-left font-bold">Time</th>
                    <th className="px-3 py-2 text-left font-bold">Instructor</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, idx) => (
                    <tr key={idx} className="border-b border-foreground hover:bg-muted">
                      <td className="px-3 py-2">{row.code}</td>
                      <td className="px-3 py-2">{row.title}</td>
                      <td className="px-3 py-2">{row.section}</td>
                      <td className="px-3 py-2">
                        {row.start_time}-{row.end_time}
                      </td>
                      <td className="px-3 py-2">{row.instructor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <button
          onClick={handleImport}
          disabled={!preview.length || !catalogYearId || loading}
          className="neo-button w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Importing..." : "Import CSV Data"}
        </button>
      </div>

      <div className="neo-card">
        <h3 className="text-lg font-bold uppercase tracking-wider mb-3">CSV Format Example</h3>
        <div className="bg-muted p-4 border border-foreground text-xs font-mono overflow-x-auto">
          <pre>{`code,title,section,instructor,semester,year,start_time,end_time,day_of_week,room_number,capacity
CS101,Introduction to Computer Science,A,Dr. Smith,Spring,2025,09:00,10:30,MWF,101,30
CS101,Introduction to Computer Science,B,Dr. Johnson,Spring,2025,11:00,12:30,TR,102,30
CS102,Data Structures,A,Dr. Williams,Spring,2025,10:00,11:30,TR,103,25`}</pre>
        </div>
      </div>
    </div>
  )
}
