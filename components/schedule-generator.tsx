"use client"

import { useState, useEffect } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"

interface ScheduleGeneratorProps {
  catalogYearId: string
  graduationSemester: string
  degreeId: string
  degreeName: string
  selectedCourses: Set<string>
  supabase: SupabaseClient
}

interface Semester {
  id: string
  name: string
  year: number
  season: "Fall" | "Spring" | "Summer"
  allocations: SemesterAllocation[]
}

interface SemesterAllocation {
  categoryId: string
  categoryName: string
  type: "university" | "degree"
  selectedCourseId?: string
  requiredCredits: number
  remainingCredits: number
  assignedCredits: number
}

interface Category {
  id: string
  name: string
  min_credits_required: number
  type: "university" | "degree"
}

interface Course {
  id: string
  code: string
  title: string
  credits: number
}

export default function ScheduleGenerator({
  catalogYearId,
  graduationSemester,
  degreeId,
  degreeName,
  selectedCourses,
  supabase,
}: ScheduleGeneratorProps) {
  const [planGenerated, setPlanGenerated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [semesters, setSemesters] = useState<Semester[]>([])
  const [allCourses, setAllCourses] = useState<Course[]>([])
  const [universityCategories, setUniversityCategories] = useState<Category[]>([])
  const [degreeCategories, setDegreeCategories] = useState<Category[]>([])
  const [categoryToCourses, setCategoryToCourses] = useState<Map<string, string[]>>(new Map())
  const [leftoverCategories, setLeftoverCategories] = useState<Category[]>([])
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)
  const [selectedCategoryForSemester, setSelectedCategoryForSemester] = useState<{
    semesterId: string
    allocIndex: number
    categoryId: string
  } | null>(null)

  const [semesterCourseSelections, setSemesterCourseSelections] = useState<{
    [key: string]: string // "${semesterId}-${allocIndex}" -> courseId
  }>({})

  const totalCompletedCourses = selectedCourses.size
  const totalCompletedCredits = allCourses
    .filter((c) => selectedCourses.has(c.id))
    .reduce((sum, c) => sum + c.credits, 0)

  useEffect(() => {
    if (planGenerated) {
      fetchDataAndGeneratePlan()
    }
  }, [planGenerated])

  const fetchDataAndGeneratePlan = async () => {
    try {
      setLoading(true)

      const [degCatsRes, univCatsRes, coursesRes, fulfillmentsRes] = await Promise.all([
        supabase
          .from("degree_categories")
          .select("*")
          .eq("degree_program_id", degreeId)
          .eq("catalog_year_id", catalogYearId),
        supabase.from("university_categories").select("*"),
        supabase.from("courses").select("*").eq("catalog_year_id", catalogYearId),
        supabase.from("course_fulfills_category").select("*"),
      ])

      if (degCatsRes.error || univCatsRes.error || coursesRes.error || fulfillmentsRes.error) {
        throw new Error("Error fetching data")
      }

      const degCats = (degCatsRes.data || []).map((c) => ({ ...c, type: "degree" as const }))
      const univCats = (univCatsRes.data || []).map((c) => ({ ...c, type: "university" as const }))
      const courses = coursesRes.data || []
      const fulfillments = fulfillmentsRes.data || []

      const catMap = new Map<string, string[]>()
      fulfillments.forEach((f) => {
        const catKey = f.degree_category_id || f.university_category_id
        if (catKey) {
          if (!catMap.has(catKey)) catMap.set(catKey, [])
          catMap.get(catKey)!.push(f.course_id)
        }
      })

      setAllCourses(courses)
      setUniversityCategories(univCats)
      setDegreeCategories(degCats)
      setCategoryToCourses(catMap)

      const completedCredits = courses.filter((c) => selectedCourses.has(c.id)).reduce((sum, c) => sum + c.credits, 0)

      const allCategories = [...degCats, ...univCats]
      const leftover = allCategories.filter((cat) => {
        const catCourses = catMap.get(cat.id) || []
        const completed = courses
          .filter((c) => catCourses.includes(c.id) && selectedCourses.has(c.id))
          .reduce((sum, c) => sum + c.credits, 0)
        return completed < cat.min_credits_required
      })

      setLeftoverCategories(leftover)
      generateSemesterPlan(leftover, courses, catMap)
      setLoading(false)
    } catch (error) {
      console.error("[v0] Error in plan generation:", error)
      setLoading(false)
    }
  }

  const generateSemesterPlan = (leftover: Category[], courses: Course[], catMap: Map<string, string[]>) => {
    const totalLeftoverCredits = leftover.reduce((sum, cat) => sum + cat.min_credits_required, 0)
    const creditsPerSemester = 16

    const parsedGraduation = graduationSemester.split(" ")
    const now = new Date()
    let currentYear = now.getFullYear()
    let currentSeason: "Fall" | "Spring" | "Summer" = now.getMonth() < 5 ? "Spring" : "Fall"

    if (currentSeason === "Spring") {
      currentSeason = "Fall"
    } else if (currentSeason === "Fall") {
      currentSeason = "Spring"
      currentYear++
    }

    const uniCategories = leftover
      .filter((cat) => cat.type === "university")
      .map((cat) => ({ ...cat, credits: cat.min_credits_required }))
    const degCategories = leftover
      .filter((cat) => cat.type === "degree")
      .map((cat) => ({ ...cat, credits: cat.min_credits_required }))

    const generatedSemesters: Semester[] = []

    while (uniCategories.length > 0 || degCategories.length > 0) {
      const semester = {
        allocations: [] as SemesterAllocation[],
        totalCredits: 16,
        remainingCredits: 16,
      }

      // First pass: allocate 4 credits at a time, preferring uni until 2 are added
      while (semester.remainingCredits >= 4) {
        let addedThisIteration = false

        const uniCategoryCount = semester.allocations.filter((alloc) => alloc.type === "university").length
        const shouldUseUni = uniCategoryCount < 2 && uniCategories.length > 0
        const shouldUseDeg = !shouldUseUni && degCategories.length > 0

        if (shouldUseUni) {
          if (uniCategories[0].credits > 4) {
            const newCategory = { ...uniCategories[0], credits: 4 }
            uniCategories[0].credits -= 4

            semester.allocations.push({
              categoryId: newCategory.id,
              categoryName: newCategory.name,
              type: "university",
              requiredCredits: newCategory.min_credits_required,
              remainingCredits: uniCategories[0].credits,
              assignedCredits: 4,
            })
            semester.remainingCredits -= 4
            addedThisIteration = true
          } else {
            const newCategory = uniCategories.shift()!
            semester.allocations.push({
              categoryId: newCategory.id,
              categoryName: newCategory.name,
              type: "university",
              requiredCredits: newCategory.min_credits_required,
              remainingCredits: 0,
              assignedCredits: newCategory.credits,
            })
            semester.remainingCredits -= newCategory.credits
            addedThisIteration = true
          }
        } else if (shouldUseDeg) {
          if (degCategories[0].credits > 4) {
            const newCategory = { ...degCategories[0], credits: 4 }
            degCategories[0].credits -= 4

            semester.allocations.push({
              categoryId: newCategory.id,
              categoryName: newCategory.name,
              type: "degree",
              requiredCredits: newCategory.min_credits_required,
              remainingCredits: degCategories[0].credits,
              assignedCredits: 4,
            })
            semester.remainingCredits -= 4
            addedThisIteration = true
          } else {
            const newCategory = degCategories.shift()!
            semester.allocations.push({
              categoryId: newCategory.id,
              categoryName: newCategory.name,
              type: "degree",
              requiredCredits: newCategory.min_credits_required,
              remainingCredits: 0,
              assignedCredits: newCategory.credits,
            })
            semester.remainingCredits -= newCategory.credits
            addedThisIteration = true
          }
        }

        if (!addedThisIteration) break
      }

      // Second pass: fill remaining credits with partial categories that fit
      if (semester.remainingCredits > 0) {
        if (uniCategories.length > 0) {
          const extraUniCat = uniCategories.find((cat) => cat.credits <= semester.remainingCredits)
          if (extraUniCat) {
            const index = uniCategories.indexOf(extraUniCat)
            const [newCategory] = uniCategories.splice(index, 1)
            semester.allocations.push({
              categoryId: newCategory.id,
              categoryName: newCategory.name,
              type: "university",
              requiredCredits: newCategory.min_credits_required,
              remainingCredits: 0,
              assignedCredits: newCategory.credits,
            })
            semester.remainingCredits -= newCategory.credits
          }
        } else {
          const extraDegCat = degCategories.find((cat) => cat.credits <= semester.remainingCredits)
          if (extraDegCat) {
            const index = degCategories.indexOf(extraDegCat)
            const [newCategory] = degCategories.splice(index, 1)
            semester.allocations.push({
              categoryId: newCategory.id,
              categoryName: newCategory.name,
              type: "degree",
              requiredCredits: newCategory.min_credits_required,
              remainingCredits: 0,
              assignedCredits: newCategory.credits,
            })
            semester.remainingCredits -= newCategory.credits
          }
        }
      }

      const year = currentYear
      const semId = `${currentSeason}-${year}-${generatedSemesters.length}`

      generatedSemesters.push({
        id: semId,
        name: `${currentSeason} ${year}`,
        year: year,
        season: currentSeason,
        allocations: semester.allocations,
      })

      if (currentSeason === "Fall") {
        currentSeason = "Spring"
        currentYear++
      } else {
        currentSeason = "Fall"
      }

      if (semester.allocations.length === 0) break
    }

    setSemesters(generatedSemesters)
  }

  const handleCategoryChangeInSemester = (semesterId: string, allocIndex: number, newCategoryId: string) => {
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === semesterId) {
          const newAllocs = [...sem.allocations]
          newAllocs[allocIndex].categoryId = newCategoryId
          newAllocs[allocIndex].selectedCourseId = undefined
          const newCat = leftoverCategories.find((c) => c.id === newCategoryId)
          if (newCat) {
            newAllocs[allocIndex].categoryName = newCat.name
          }
          return { ...sem, allocations: newAllocs }
        }
        return sem
      }),
    )
    setSelectedCategoryForSemester(null)
  }

  const handleCourseSelectInSemester = (semesterId: string, allocIndex: number, courseId: string) => {
    const key = `${semesterId}-${allocIndex}`
    setSemesterCourseSelections((prev) => ({
      ...prev,
      [key]: courseId,
    }))
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === semesterId) {
          const newAllocs = [...sem.allocations]
          newAllocs[allocIndex].selectedCourseId = courseId
          return { ...sem, allocations: newAllocs }
        }
        return sem
      }),
    )
  }

  const handleAddCategoryToSemester = (semesterId: string, categoryId: string) => {
    const category = leftoverCategories.find((c) => c.id === categoryId)
    if (!category) return

    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === semesterId) {
          const newAllocs = [...sem.allocations]
          newAllocs.push({
            categoryId: category.id,
            categoryName: category.name,
            type: category.type,
            requiredCredits: category.min_credits_required,
            remainingCredits: 0,
            assignedCredits: 4,
          })
          return { ...sem, allocations: newAllocs }
        }
        return sem
      }),
    )
  }

  const handleRemoveCategoryFromSemester = (semesterId: string, allocIndex: number) => {
    setSemesters((prev) =>
      prev.map((sem) => {
        if (sem.id === semesterId) {
          const newAllocs = sem.allocations.filter((_, i) => i !== allocIndex)
          return { ...sem, allocations: newAllocs }
        }
        return sem
      }),
    )

    // Also remove the course selection for this allocation
    setSemesterCourseSelections((prev) => {
      const newSelections = { ...prev }
      delete newSelections[`${semesterId}-${allocIndex}`]
      return newSelections
    })
  }

  const getCoursesForCategory = (categoryId: string): Course[] => {
    const courseIds = categoryToCourses.get(categoryId) || []
    return allCourses.filter((c) => courseIds.includes(c.id))
  }

  const calculateSemesterCredits = (semester: Semester): { selected: number; total: number } => {
    let selectedCredits = 0
    let totalCredits = 0

    semester.allocations.forEach((alloc, idx) => {
      const key = `${semester.id}-${idx}`
      const selectedCourseId = semesterCourseSelections[key]

      if (selectedCourseId) {
        const course = allCourses.find((c) => c.id === selectedCourseId)
        if (course) {
          selectedCredits += course.credits
        }
      }

      // If category has only one course option, auto-count it
      const courses = getCoursesForCategory(alloc.categoryId)
      if (courses.length === 1 && !selectedCourseId) {
        selectedCredits += courses[0].credits
      }

      totalCredits += alloc.assignedCredits
    })

    return { selected: selectedCredits, total: totalCredits }
  }

  if (!planGenerated) {
    return (
      <div className="neo-card">
        <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">Generate Degree Plan</h2>
        <p className="text-muted-foreground text-sm mb-6">
          Based on the {totalCompletedCourses} courses ({totalCompletedCredits} credits) you've completed, we'll
          generate a plan for your remaining semesters.
        </p>
        <button
          onClick={() => setPlanGenerated(true)}
          className="neo-button w-full"
          disabled={selectedCourses.size === 0}
        >
          Generate My Degree Plan
        </button>
      </div>
    )
  }

  if (loading) {
    return <div className="neo-card py-8 text-center">Generating your degree plan...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Leftover Categories */}
      <div className="neo-card">
        <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Remaining Requirements</h3>
        <div className="space-y-2">
          {leftoverCategories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">All requirements satisfied!</div>
          ) : (
            leftoverCategories.map((cat) => (
              <div
                key={cat.id}
                className="border-2 border-border bg-surface p-3 cursor-pointer hover:bg-surface-secondary"
                onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
              >
                <div className="font-bold uppercase text-sm">{cat.name}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {cat.min_credits_required} credits • {cat.type === "degree" ? "Degree" : "Spartan Studies"}
                </div>
                {expandedCategory === cat.id && (
                  <div className="mt-3 pt-3 border-t-2 border-border space-y-1">
                    {getCoursesForCategory(cat.id).map((course) => (
                      <div key={course.id} className="text-xs p-2 bg-background border-l-2 border-border">
                        <div className="font-bold">{course.code}</div>
                        <div className="text-muted-foreground">{course.title}</div>
                        <div className="text-muted-foreground text-xs mt-1">({course.credits} credits)</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Semester Plans */}
      <div className="lg:col-span-2 space-y-4">
        <div className="neo-card">
          <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Semester Plan</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Planned semesters to complete remaining{" "}
            {leftoverCategories.reduce((sum, cat) => sum + cat.min_credits_required, 0)} credits
          </p>
        </div>

        {semesters.map((semester) => {
          const creditInfo = calculateSemesterCredits(semester)

          return (
            <div key={semester.id} className="neo-card">
              <div className="flex items-center justify-between mb-4">
                <div className="font-bold uppercase tracking-wider">{semester.name}</div>
                <div className="font-bold text-sm bg-background px-3 py-1 border-2 border-foreground">
                  {creditInfo.selected}/{creditInfo.total} credits
                </div>
              </div>
              <div className="space-y-4">
                {semester.allocations.map((alloc, idx) => {
                  const courses = getCoursesForCategory(alloc.categoryId)
                  const isExpanded = expandedCategory === `${semester.id}-${idx}`
                  const selectedKey = `${semester.id}-${idx}`
                  const selectedCourseId = semesterCourseSelections[selectedKey]
                  const selectedCourse = selectedCourseId ? allCourses.find((c) => c.id === selectedCourseId) : null

                  const displayCourse = selectedCourse || (courses.length === 1 ? courses[0] : null)

                  return (
                    <div key={idx} className="border-2 border-border bg-surface">
                      {/* Category Header - Clickable to expand */}
                      <button
                        onClick={() => setExpandedCategory(isExpanded ? null : `${semester.id}-${idx}`)}
                        className="w-full text-left p-4 hover:bg-surface-secondary transition-colors flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <div className="font-bold uppercase tracking-wide text-foreground">{alloc.categoryName}</div>
                          <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wide">
                            {alloc.type === "degree" ? "Degree Category" : "Spartan Studies"}
                          </div>
                          {displayCourse && (
                            <div className="text-sm font-bold mt-2 text-foreground">
                              {displayCourse.code} ({displayCourse.credits} credits)
                            </div>
                          )}
                          {!displayCourse && (
                            <div className="text-sm font-bold mt-2 text-muted-foreground">
                              {courses.length === 0 ? "No courses available" : "No course selected"}
                            </div>
                          )}
                        </div>
                        <div className="ml-4 flex-shrink-0 flex items-center gap-2">
                          {/* Remove button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleRemoveCategoryFromSemester(semester.id, idx)
                            }}
                            className="p-2 hover:bg-background transition-colors border border-border"
                            title="Remove category"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                          <svg
                            className={`w-5 h-5 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 14l-7 7m0 0l-7-7m7 7V3"
                            />
                          </svg>
                        </div>
                      </button>

                      {/* Expanded Content */}
                      {isExpanded && (
                        <div className="border-t-2 border-border p-4 bg-background space-y-3">
                          {/* Change Category Dropdown */}
                          <div>
                            <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2 block">
                              Change Category
                            </label>
                            <select
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleCategoryChangeInSemester(semester.id, idx, e.target.value)
                                }
                              }}
                              className="neo-input w-full text-sm font-bold"
                            >
                              <option value="">Select different category...</option>
                              {leftoverCategories
                                .filter((cat) => cat.id !== alloc.categoryId)
                                .map((cat) => (
                                  <option key={cat.id} value={cat.id}>
                                    {cat.name} ({cat.min_credits_required} credits) •{" "}
                                    {cat.type === "degree" ? "Degree" : "Spartan Studies"}
                                  </option>
                                ))}
                            </select>
                          </div>

                          {/* Course Selection */}
                          <div>
                            <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2 block">
                              Select Course
                            </label>
                            <select
                              value={selectedCourseId || ""}
                              onChange={(e) => handleCourseSelectInSemester(semester.id, idx, e.target.value)}
                              className="neo-input w-full text-sm font-bold"
                            >
                              <option value="">
                                {courses.length === 1
                                  ? `${courses[0].code} (${courses[0].credits} credits) - Auto selected`
                                  : "Select course..."}
                              </option>
                              {courses.length > 1 &&
                                courses.map((course) => (
                                  <option key={course.id} value={course.id}>
                                    {course.code}: {course.title} ({course.credits} credits)
                                  </option>
                                ))}
                            </select>
                          </div>

                          {/* Available Courses List */}
                          {courses.length > 0 && (
                            <div>
                              <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">
                                Available Courses
                              </div>
                              <div className="space-y-1 max-h-40 overflow-y-auto">
                                {courses.map((course) => (
                                  <div key={course.id} className="p-2 bg-surface border-l-2 border-border text-xs">
                                    <div className="font-bold">{course.code}</div>
                                    <div className="text-muted-foreground text-xs">{course.title}</div>
                                    <div className="text-muted-foreground text-xs mt-1">({course.credits} credits)</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}

                <div>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddCategoryToSemester(semester.id, e.target.value)
                        e.target.value = ""
                      }
                    }}
                    className="neo-input w-full text-sm font-bold bg-surface border-dashed"
                  >
                    <option value="">+ Add Category to {semester.name}</option>
                    {leftoverCategories
                      .filter((cat) => !semester.allocations.some((alloc) => alloc.categoryId === cat.id))
                      .map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({cat.min_credits_required} credits) •{" "}
                          {cat.type === "degree" ? "Degree" : "Spartan Studies"}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
