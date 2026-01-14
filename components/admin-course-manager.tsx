"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"

interface Degree {
  id: string
  code: string
  name: string
}

interface CatalogYear {
  id: string
  year: number
}

interface UniversityCategory {
  id: string
  name: string
  catalog_year: number
  min_credits_required: number
}

interface DegreeCategory {
  id: string
  name: string
  degree_program_id: string
  degree_program?: { code: string; name: string }
  catalog_year_id: string
  catalog_year?: { year: number }
  min_credits_required: number
  semester_constraint: string
  catalog_years: { year: number }
}

interface Course {
  id: string
  code: string
  title: string
  credits: number
  catalog_year_id: string
}

interface Prerequisites {
  courses: string[]
  universityCategories: string[]
  degreeCategories: string[]
}

interface CategoryConnection {
  type: "university" | "degree"
  id: string
  name: string
  year: number
}

export default function AdminCourseManager() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const [degrees, setDegrees] = useState<Degree[]>([])
  const [catalogYears, setCatalogYears] = useState<CatalogYear[]>([])
  const [universityCats, setUniversityCats] = useState<UniversityCategory[]>([])
  const [degreeCats, setDegreeCats] = useState<DegreeCategory[]>([])
  const [allCourses, setAllCourses] = useState<Course[]>([])

  const [currentStep, setCurrentStep] = useState(1) // Step 1: Course info, Step 2: Prerequisites, Step 3: Categories
  const [courseForm, setCourseForm] = useState({ code: "", title: "", credits: 4 })
  const [courseId, setCourseId] = useState<string | null>(null)
  const [catalogYearId, setCatalogYearId] = useState<string | null>(null)
  const [selectedPrerequisites, setSelectedPrerequisites] = useState<Prerequisites>({
    courses: [],
    universityCategories: [],
    degreeCategories: [],
  })
  const [categoryConnections, setCategoryConnections] = useState<CategoryConnection[]>([])
  const [newConnection, setNewConnection] = useState<{
    type: "university" | "degree" | null
    categoryType: "university" | "degree" | null
    degreeId: string
    categoryId: string
  }>({
    type: null,
    categoryType: null,
    degreeId: "",
    categoryId: "",
  })

  const [prereqSearch, setPrereqSearch] = useState("")
  const [prereqType, setPrereqType] = useState<"course" | "universityCategory" | "degreeCategory">("course")

  const [selectedDegreeForPrereq, setSelectedDegreeForPrereq] = useState<string>("")
  const [selectedDegreeForConnection, setSelectedDegreeForConnection] = useState<string>("")

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    fetchDegrees()
    fetchAllCategories()
    fetchAllCourses()
  }, [])

  const fetchDegrees = async () => {
    const { data } = await supabase.from("degree_programs").select("*")
    if (data) setDegrees(data)
  }

  const fetchAllCategories = async () => {
    const { data: uniCats } = await supabase.from("university_categories").select("*")
    if (uniCats) setUniversityCats(uniCats)

    const { data: degCats } = await supabase
      .from("degree_categories")
      .select(
        "id, name, degree_program_id, catalog_year_id, min_credits_required, semester_constraint, catalog_years(year)",
      )
    if (degCats) {
      console.log("[v0] Fetched degree categories:", degCats)
      setDegreeCats(degCats as any)
    }
  }

  const fetchAllCourses = async () => {
    const { data } = await supabase.from("courses").select("*")
    if (data) setAllCourses(data)
  }

  const handleAddCourse = async () => {
    if (!courseForm.code || !courseForm.title) {
      setMessage("Please fill in course code and title")
      return
    }

    setLoading(true)

    const { data: existingCatalogYear } = await supabase
      .from("catalog_years")
      .select("*")
      .eq("year", 2023)
      .limit(1)
      .single()

    let catalogId = existingCatalogYear?.id

    if (!catalogId && degrees.length > 0) {
      const { data: newCatalogYear } = await supabase
        .from("catalog_years")
        .insert([{ year: 2023, degree_program_id: degrees[0].id }])
        .select()
        .single()
      catalogId = newCatalogYear?.id
    }

    if (!catalogId) {
      setMessage("Error: Could not create catalog year")
      setLoading(false)
      return
    }

    setCatalogYearId(catalogId)

    const { data: newCourse, error } = await supabase
      .from("courses")
      .insert([
        {
          code: courseForm.code,
          title: courseForm.title,
          credits: courseForm.credits,
          catalog_year_id: catalogId,
        },
      ])
      .select()
      .single()

    if (error) {
      setMessage(`Error: ${error.message}`)
      console.log("[v0] Course insertion error:", error)
    } else if (newCourse) {
      setCourseId(newCourse.id)
      setMessage("Course added! Now add prerequisites (optional).")
      setCurrentStep(2)
    }
    setLoading(false)
  }

  const handleAddPrerequisites = async () => {
    if (
      (selectedPrerequisites.courses.length > 0 ||
        selectedPrerequisites.universityCategories.length > 0 ||
        selectedPrerequisites.degreeCategories.length > 0) &&
      courseId
    ) {
      setLoading(true)

      const prereqInserts = [
        ...selectedPrerequisites.courses.map((prereqId) => ({
          course_id: courseId,
          prerequisite_course_id: prereqId,
        })),
        ...selectedPrerequisites.universityCategories.map((catId) => ({
          course_id: courseId,
          prerequisite_university_category_id: catId,
        })),
        ...selectedPrerequisites.degreeCategories.map((catId) => ({
          course_id: courseId,
          prerequisite_degree_category_id: catId,
        })),
      ]

      const { error } = await supabase.from("course_prerequisites").insert(prereqInserts)

      if (error) {
        setMessage(`Error adding prerequisites: ${error.message}`)
        console.log("[v0] Prerequisites error:", error)
      } else {
        setMessage("Prerequisites added! Now connect to categories.")
      }

      setLoading(false)
    }

    setCurrentStep(3)
  }

  const handleConnectCategory = async () => {
    if (!newConnection.categoryId) {
      setMessage("Please select a category")
      return
    }

    const newCat: CategoryConnection = {
      type: newConnection.categoryType === "university" ? "university" : "degree",
      id: newConnection.categoryId,
      name:
        newConnection.categoryType === "university"
          ? universityCats.find((c) => c.id === newConnection.categoryId)?.name || ""
          : degreeCats.find((c) => c.id === newConnection.categoryId)?.name || "",
      year: 2023,
    }

    setCategoryConnections([...categoryConnections, newCat])
    setNewConnection({ type: null, categoryType: null, degreeId: "", categoryId: "" })
    setSelectedDegreeForConnection("")
    setMessage("Category added! Add another or submit.")
  }

  const handleSubmitAllConnections = async () => {
    if (categoryConnections.length === 0) {
      setMessage("Please connect at least one category")
      return
    }

    if (!courseId) {
      setMessage("Error: No course found")
      return
    }

    setLoading(true)

    const connectionsToInsert = categoryConnections.map((conn) => ({
      course_id: courseId,
      university_category_id: conn.type === "university" ? conn.id : null,
      degree_category_id: conn.type === "degree" ? conn.id : null,
      year: 2023,
    }))

    const { error } = await supabase.from("course_fulfills_category").insert(connectionsToInsert)

    if (error) {
      setMessage(`Error: ${error.message}`)
      console.log("[v0] Category connection error:", error)
    } else {
      setMessage("Course and all connections saved successfully!")
      setCurrentStep(1)
      setCourseForm({ code: "", title: "", credits: 4 })
      setCourseId(null)
      setSelectedPrerequisites({
        courses: [],
        universityCategories: [],
        degreeCategories: [],
      })
      setCategoryConnections([])
      fetchAllCourses()
    }

    setLoading(false)
  }

  return (
    <div className="p-6 bg-white border-4 border-black">
      <h2 className="text-2xl font-bold mb-6 tracking-wider">ADD COURSE TO DATABASE</h2>

      {/* STEP 1: COURSE INFORMATION */}
      {currentStep === 1 && (
        <div className="p-6 border-4 border-black bg-gray-50">
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-2 tracking-wider">STEP 1: COURSE INFORMATION</h3>
            <p className="text-sm font-mono mb-4">Fill in the required course details</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2 tracking-wider">COURSE CODE</label>
              <input
                type="text"
                placeholder="e.g., CS101"
                value={courseForm.code}
                onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value.toUpperCase() })}
                className="w-full p-3 border-3 border-black font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2 tracking-wider">COURSE TITLE</label>
              <input
                type="text"
                placeholder="e.g., Introduction to Computer Science"
                value={courseForm.title}
                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                className="w-full p-3 border-3 border-black font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2 tracking-wider">CREDITS</label>
              <input
                type="number"
                min="1"
                max="12"
                value={courseForm.credits}
                onChange={(e) => setCourseForm({ ...courseForm, credits: Number.parseInt(e.target.value) || 4 })}
                className="w-full p-3 border-3 border-black font-mono text-sm"
              />
            </div>

            <button
              onClick={handleAddCourse}
              disabled={loading}
              className="w-full p-4 bg-[#d0012b] text-white font-bold text-lg tracking-wider border-3 border-black hover:bg-red-700 disabled:opacity-50 mt-4"
            >
              {loading ? "SAVING COURSE..." : "NEXT: ADD PREREQUISITES"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: ADD PREREQUISITES */}
      {currentStep === 2 && (
        <div className="p-6 border-4 border-black bg-gray-50">
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-2 tracking-wider">STEP 2: ADD PREREQUISITES (OPTIONAL)</h3>
            <p className="text-sm font-mono mb-4 text-gray-600">
              {courseForm.code} - {courseForm.title} ({courseForm.credits} credits)
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-bold mb-3 tracking-wider">PREREQUISITE TYPE</label>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setPrereqType("course")}
                className={`flex-1 p-2 font-bold border-2 border-black text-sm ${
                  prereqType === "course" ? "bg-[#d0012b] text-white" : "bg-white text-black hover:bg-gray-100"
                }`}
              >
                COURSE
              </button>
              <button
                onClick={() => setPrereqType("universityCategory")}
                className={`flex-1 p-2 font-bold border-2 border-black text-sm ${
                  prereqType === "universityCategory"
                    ? "bg-[#d0012b] text-white"
                    : "bg-white text-black hover:bg-gray-100"
                }`}
              >
                SPARTAN STUDIES
              </button>
              <button
                onClick={() => setPrereqType("degreeCategory")}
                className={`flex-1 p-2 font-bold border-2 border-black text-sm ${
                  prereqType === "degreeCategory" ? "bg-[#d0012b] text-white" : "bg-white text-black hover:bg-gray-100"
                }`}
              >
                DEGREE CATEGORY
              </button>
            </div>
          </div>

          {/* Search bar for prerequisites */}
          <div className="mb-6">
            <label className="block text-sm font-bold mb-3 tracking-wider">SEARCH PREREQUISITES</label>
            <input
              type="text"
              placeholder={prereqType === "course" ? "Search by course code or name..." : "Search category name..."}
              value={prereqSearch}
              onChange={(e) => setPrereqSearch(e.target.value.toUpperCase())}
              className="w-full p-3 border-3 border-black font-mono text-sm mb-3"
            />
          </div>

          {/* COURSE PREREQUISITES */}
          {prereqType === "course" && (
            <div className="mb-6">
              <label className="block text-sm font-bold mb-3 tracking-wider">SELECT PREREQUISITE COURSES</label>
              <div className="space-y-2 border-3 border-black p-3 max-h-64 overflow-y-auto bg-white">
                {allCourses
                  .filter((c) => {
                    if (c.code === courseForm.code) return false
                    if (!prereqSearch) return true
                    return c.code.includes(prereqSearch) || c.title.toUpperCase().includes(prereqSearch)
                  })
                  .map((course) => (
                    <div
                      key={course.id}
                      onClick={() => {
                        if (selectedPrerequisites.courses.includes(course.id)) {
                          setSelectedPrerequisites({
                            ...selectedPrerequisites,
                            courses: selectedPrerequisites.courses.filter((id) => id !== course.id),
                          })
                        } else {
                          setSelectedPrerequisites({
                            ...selectedPrerequisites,
                            courses: [...selectedPrerequisites.courses, course.id],
                          })
                        }
                      }}
                      className={`p-3 cursor-pointer border-l-4 ${
                        selectedPrerequisites.courses.includes(course.id)
                          ? "border-[#d0012b] bg-red-50"
                          : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="font-mono font-bold text-sm">{course.code}</div>
                      <div className="text-xs text-gray-600">{course.title}</div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* UNIVERSITY CATEGORY PREREQUISITES */}
          {prereqType === "universityCategory" && (
            <div className="mb-6">
              <label className="block text-sm font-bold mb-3 tracking-wider">SELECT SPARTAN STUDIES CATEGORY</label>
              <div className="space-y-2 border-3 border-black p-3 max-h-64 overflow-y-auto bg-white">
                {universityCats
                  .filter((c) => {
                    if (!prereqSearch) return true
                    return c.name.toUpperCase().includes(prereqSearch)
                  })
                  .map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => {
                        if (selectedPrerequisites.universityCategories.includes(cat.id)) {
                          setSelectedPrerequisites({
                            ...selectedPrerequisites,
                            universityCategories: selectedPrerequisites.universityCategories.filter(
                              (id) => id !== cat.id,
                            ),
                          })
                        } else {
                          setSelectedPrerequisites({
                            ...selectedPrerequisites,
                            universityCategories: [...selectedPrerequisites.universityCategories, cat.id],
                          })
                        }
                      }}
                      className={`p-3 cursor-pointer border-l-4 ${
                        selectedPrerequisites.universityCategories.includes(cat.id)
                          ? "border-[#d0012b] bg-red-50"
                          : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="font-mono font-bold text-sm">{cat.name}</div>
                      <div className="text-xs text-gray-600">Min Credits: {cat.min_credits_required}</div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* DEGREE CATEGORY PREREQUISITES */}
          {prereqType === "degreeCategory" && (
            <div className="mb-6">
              <div className="mb-4">
                <label className="block text-sm font-bold mb-2 tracking-wider">STEP 1: SELECT DEGREE</label>
                <select
                  value={selectedDegreeForPrereq}
                  onChange={(e) => {
                    setSelectedDegreeForPrereq(e.target.value)
                    setPrereqSearch("")
                  }}
                  className="w-full p-3 border-3 border-black font-mono text-sm"
                >
                  <option value="">-- Select Degree --</option>
                  {degrees.map((deg) => (
                    <option key={deg.id} value={deg.id}>
                      {deg.code} - {deg.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedDegreeForPrereq && (
                <>
                  <label className="block text-sm font-bold mb-3 tracking-wider">STEP 2: SELECT CATEGORY</label>
                  <div className="space-y-2 border-3 border-black p-3 max-h-64 overflow-y-auto bg-white">
                    {degreeCats
                      .filter((c) => {
                        if (c.degree_program_id !== selectedDegreeForPrereq) return false
                        if (!prereqSearch) return true
                        return c.name.toUpperCase().includes(prereqSearch)
                      })
                      .map((cat) => (
                        <div
                          key={cat.id}
                          onClick={() => {
                            if (selectedPrerequisites.degreeCategories.includes(cat.id)) {
                              setSelectedPrerequisites({
                                ...selectedPrerequisites,
                                degreeCategories: selectedPrerequisites.degreeCategories.filter((id) => id !== cat.id),
                              })
                            } else {
                              setSelectedPrerequisites({
                                ...selectedPrerequisites,
                                degreeCategories: [...selectedPrerequisites.degreeCategories, cat.id],
                              })
                            }
                          }}
                          className={`p-3 cursor-pointer border-l-4 ${
                            selectedPrerequisites.degreeCategories.includes(cat.id)
                              ? "border-[#d0012b] bg-red-50"
                              : "border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          <div className="font-mono font-bold text-sm">{cat.name}</div>
                          <div className="text-xs text-gray-600">
                            {cat.degree_program ? `${cat.degree_program.code} • ` : ""}
                            Year {cat.catalog_year_id || "N/A"} • Min Credits: {cat.min_credits_required}
                          </div>
                        </div>
                      ))}
                  </div>
                </>
              )}
            </div>
          )}

          {(selectedPrerequisites.courses.length > 0 ||
            selectedPrerequisites.universityCategories.length > 0 ||
            selectedPrerequisites.degreeCategories.length > 0) && (
            <div className="mb-4 p-3 border-2 border-[#d0012b] bg-red-50">
              <p className="text-sm font-bold">
                {selectedPrerequisites.courses.length +
                  selectedPrerequisites.universityCategories.length +
                  selectedPrerequisites.degreeCategories.length}{" "}
                prerequisite(s) selected
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => {
                setCurrentStep(3)
                setMessage("Prerequisites skipped. Now connect to categories.")
              }}
              className="flex-1 p-4 border-3 border-black font-bold text-lg tracking-wider hover:bg-gray-100"
            >
              SKIP PREREQUISITES
            </button>
            <button
              onClick={handleAddPrerequisites}
              disabled={loading}
              className="flex-1 p-4 bg-[#d0012b] text-white font-bold text-lg tracking-wider border-3 border-black hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "SAVING PREREQUISITES..." : "NEXT: CONNECT TO CATEGORIES"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: CATEGORY CONNECTION */}
      {currentStep === 3 && (
        <div className="p-6 border-4 border-black bg-gray-50">
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-2 tracking-wider">STEP 3: CONNECT TO CATEGORY (OPTIONAL)</h3>
            <p className="text-sm font-mono mb-4 text-gray-600">
              {courseForm.code} - {courseForm.title} ({courseForm.credits} credits)
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-bold mb-3 tracking-wider">CATEGORY TYPE</label>
            <div className="flex gap-2">
              <button
                onClick={() => setNewConnection({ ...newConnection, categoryType: "university" })}
                className={`flex-1 p-3 font-bold border-2 border-black ${
                  newConnection.categoryType === "university"
                    ? "bg-[#d0012b] text-white"
                    : "bg-white text-black hover:bg-gray-100"
                }`}
              >
                UNIVERSITY CATEGORY
              </button>
              <button
                onClick={() => setNewConnection({ ...newConnection, categoryType: "degree" })}
                className={`flex-1 p-3 font-bold border-2 border-black ${
                  newConnection.categoryType === "degree"
                    ? "bg-[#d0012b] text-white"
                    : "bg-white text-black hover:bg-gray-100"
                }`}
              >
                DEGREE CATEGORY
              </button>
            </div>
          </div>

          {/* University Category Selection */}
          {newConnection.categoryType === "university" && (
            <div className="mb-6">
              <label className="block text-sm font-bold mb-3 tracking-wider">SELECT SPARTAN STUDIES CATEGORY</label>
              <div className="space-y-2 border-3 border-black p-3 max-h-48 overflow-y-auto bg-white">
                {universityCats
                  .filter((c) => c.catalog_year === 2023)
                  .map((cat) => (
                    <div
                      key={cat.id}
                      onClick={() => setNewConnection({ ...newConnection, categoryId: cat.id })}
                      className={`p-3 cursor-pointer border-l-4 ${
                        newConnection.categoryId === cat.id
                          ? "border-[#d0012b] bg-red-50"
                          : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="font-mono font-bold text-sm">{cat.name}</div>
                      <div className="text-xs text-gray-600">Min Credits: {cat.min_credits_required}</div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Degree Category Selection */}
          {newConnection.categoryType === "degree" && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-bold mb-2 tracking-wider">SELECT DEGREE</label>
                <select
                  value={newConnection.degreeId}
                  onChange={(e) => {
                    console.log("[v0] Selected degree:", e.target.value)
                    setNewConnection({ ...newConnection, degreeId: e.target.value, categoryId: "" })
                    setSelectedDegreeForConnection(e.target.value)
                  }}
                  className="w-full p-3 border-3 border-black font-mono text-sm"
                >
                  <option value="">-- Select Degree --</option>
                  {degrees.map((deg) => (
                    <option key={deg.id} value={deg.id}>
                      {deg.code} - {deg.name}
                    </option>
                  ))}
                </select>
              </div>

              {newConnection.degreeId && (
                <div className="mb-6">
                  <label className="block text-sm font-bold mb-3 tracking-wider">DEGREE-SPECIFIC CATEGORIES</label>
                  <div className="space-y-2 border-3 border-black p-3 max-h-48 overflow-y-auto bg-white">
                    {(() => {
                      const filtered = degreeCats.filter((c) => {
                        console.log(
                          "[v0] Checking category:",
                          c.name,
                          "degree_program_id:",
                          c.degree_program_id,
                          "selected:",
                          newConnection.degreeId,
                          "match:",
                          c.degree_program_id === newConnection.degreeId,
                        )
                        return c.degree_program_id === newConnection.degreeId
                      })
                      console.log("[v0] Filtered categories count:", filtered.length)
                      return filtered.map((cat) => (
                        <div
                          key={cat.id}
                          onClick={() => setNewConnection({ ...newConnection, categoryId: cat.id })}
                          className={`p-3 cursor-pointer border-l-4 ${
                            newConnection.categoryId === cat.id
                              ? "border-[#d0012b] bg-red-50"
                              : "border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          <div className="font-mono text-sm font-bold">{cat.name}</div>
                          <div className="text-xs text-gray-600">
                            Year {(cat.catalog_years as any)?.year || "N/A"} • Min Credits: {cat.min_credits_required}
                          </div>
                        </div>
                      ))
                    })()}
                  </div>
                </div>
              )}
            </>
          )}

          <button
            onClick={handleConnectCategory}
            disabled={!newConnection.categoryId || !newConnection.categoryType}
            className="w-full p-4 bg-[#d0012b] text-white font-bold text-lg tracking-wider border-3 border-black hover:bg-red-700 disabled:opacity-50 mb-4"
          >
            ADD THIS CATEGORY
          </button>

          {/* Display Connected Categories */}
          {categoryConnections.length > 0 && (
            <div className="mt-6 p-4 border-3 border-black bg-white">
              <h4 className="font-bold mb-3 tracking-wider">CONNECTED CATEGORIES ({categoryConnections.length})</h4>
              <div className="space-y-2 mb-4">
                {categoryConnections.map((conn, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-2 border-l-4 border-[#d0012b] bg-red-50"
                  >
                    <div>
                      <div className="font-mono text-sm font-bold">{conn.name}</div>
                      <div className="text-xs text-gray-600">
                        {conn.type.toUpperCase()} - Year {conn.year}
                      </div>
                    </div>
                    <button
                      onClick={() => setCategoryConnections(categoryConnections.filter((_, i) => i !== idx))}
                      className="px-3 py-1 border-2 border-black text-sm font-bold hover:bg-gray-100"
                    >
                      REMOVE
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setNewConnection({ type: null, categoryType: null, degreeId: "", categoryId: "" })
                    setSelectedDegreeForConnection("")
                    setMessage("")
                  }}
                  className="flex-1 p-3 border-3 border-black font-bold tracking-wider hover:bg-gray-100"
                >
                  ADD ANOTHER CATEGORY
                </button>
                <button
                  onClick={handleSubmitAllConnections}
                  disabled={loading}
                  className="flex-1 p-3 bg-[#d0012b] text-white font-bold tracking-wider border-3 border-black hover:bg-red-700 disabled:opacity-50"
                >
                  {loading ? "SAVING..." : "SAVE COURSE"}
                </button>
              </div>
            </div>
          )}

          {categoryConnections.length === 0 && (
            <button
              onClick={() => {
                setMessage("Course saved without category connections!")
                setCurrentStep(1)
                setCourseForm({ code: "", title: "", credits: 4 })
                setCourseId(null)
                setSelectedPrerequisites({
                  courses: [],
                  universityCategories: [],
                  degreeCategories: [],
                })
                setCategoryConnections([])
                fetchAllCourses()
              }}
              className="w-full p-4 border-3 border-black font-bold text-lg tracking-wider hover:bg-gray-100"
            >
              SKIP CATEGORIES & SAVE COURSE
            </button>
          )}
        </div>
      )}

      {/* Status Message */}
      {message && (
        <div className="mt-6 p-4 border-2 border-black bg-white">
          <p className="text-sm font-mono">{message}</p>
        </div>
      )}
    </div>
  )
}
