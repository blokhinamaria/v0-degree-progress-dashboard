"use client"

import { useState, useEffect } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"

interface CompletedCoursesViewProps {
  degreeId: string
  degreeName: string
  catalogYearId: string
  catalogYear: string
  supabase: SupabaseClient
  onCoursesSelected?: (courses: Set<string>) => void
}

interface Category {
  id: string
  name: string
  min_credits_required: number
}

interface Course {
  id: string
  code: string
  title: string
  credits: number
}

interface CategoryCompletion {
  completed: number
  required: number
  percentage: number
}

export default function CompletedCoursesView({
  degreeId,
  degreeName,
  catalogYearId,
  catalogYear,
  supabase,
  onCoursesSelected,
}: CompletedCoursesViewProps) {
  const [allCourses, setAllCourses] = useState<Course[]>([])
  const [universityCategories, setUniversityCategories] = useState<Category[]>([])
  const [degreeCategories, setDegreeCategories] = useState<Category[]>([])
  const [categoryToCourses, setCategoryToCourses] = useState<Map<string, string[]>>(new Map())
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null)

        const { data: degCats, error: degCatError } = await supabase
          .from("degree_categories")
          .select("*")
          .eq("degree_program_id", degreeId)
          .eq("catalog_year_id", catalogYearId)

        if (degCatError) throw degCatError
        console.log("[v0] Degree categories loaded:", degCats?.length || 0)

        const { data: univCats, error: univCatError } = await supabase.from("university_categories").select("*")

        if (univCatError) throw univCatError
        console.log("[v0] University categories loaded:", univCats?.length || 0)

        const categoryIds = [...(degCats || []).map((c) => c.id), ...(univCats || []).map((c) => c.id)]
        console.log("[v0] Total categories:", categoryIds.length)

        const { data: fulfillments, error: fulfillmentError } = await supabase
          .from("course_fulfills_category")
          .select("*")
          .or(
            `degree_category_id.in.(${categoryIds.filter((id) => degCats?.some((c) => c.id === id)).join(",")}),university_category_id.in.(${categoryIds.filter((id) => univCats?.some((c) => c.id === id)).join(",")})`,
          )

        if (fulfillmentError) throw fulfillmentError
        console.log("[v0] Fulfillments loaded:", fulfillments?.length || 0)

        const courseIds = fulfillments?.map((f) => f.course_id) || []
        console.log("[v0] Unique course IDs from fulfillments:", courseIds.length)

        let courses: any[] = []
        if (courseIds.length > 0) {
          const { data: coursesData, error: coursesError } = await supabase
            .from("courses")
            .select("*")
            .in("id", courseIds)
            .order("code")

          if (coursesError) throw coursesError
          courses = coursesData || []
        }
        console.log("[v0] Courses loaded:", courses.length)

        const catToCourses = new Map<string, string[]>()
        ;(fulfillments || []).forEach((f) => {
          const catKey = f.degree_category_id || f.university_category_id
          if (catKey) {
            if (!catToCourses.has(catKey)) {
              catToCourses.set(catKey, [])
            }
            catToCourses.get(catKey)!.push(f.course_id)
          }
        })
        console.log("[v0] Category to courses map built with", catToCourses.size, "categories")

        setAllCourses(courses)
        setDegreeCategories(degCats || [])
        setUniversityCategories(univCats || [])
        setCategoryToCourses(catToCourses)
        setLoading(false)
      } catch (err) {
        console.log("[v0] Error fetching data:", err)
        setError("Failed to load courses and categories.")
        setLoading(false)
      }
    }

    if (catalogYearId && degreeId) {
      fetchData()
    }
  }, [degreeId, catalogYearId, supabase])

  const getCategoryCompletion = (categoryId: string): CategoryCompletion => {
    const category = [...degreeCategories, ...universityCategories].find((c) => c.id === categoryId)
    if (!category) return { completed: 0, required: category?.min_credits_required || 0, percentage: 0 }

    const courseIdsForCategory = categoryToCourses.get(categoryId) || []
    const completedCourses = allCourses.filter((c) => courseIdsForCategory.includes(c.id) && selectedCourses.has(c.id))
    const completed = completedCourses.reduce((sum, c) => sum + c.credits, 0)
    const required = category.min_credits_required
    const percentage = required > 0 ? Math.min((completed / required) * 100, 100) : 0

    return { completed, required, percentage }
  }

  const toggleCourse = (courseId: string) => {
    const newSelected = new Set(selectedCourses)
    if (newSelected.has(courseId)) {
      newSelected.delete(courseId)
    } else {
      newSelected.add(courseId)
    }
    setSelectedCourses(newSelected)
    onCoursesSelected?.(newSelected)
  }

  const toggleCategoryExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  const totalCompletedCourses = selectedCourses.size
  const totalCompletedCredits = Array.from(selectedCourses).reduce((sum, courseId) => {
    const course = allCourses.find((c) => c.id === courseId)
    return sum + (course?.credits || 0)
  }, 0)

  const totalAvailableCredits = allCourses.reduce((sum, c) => sum + c.credits, 0)
  const overallPercentage =
    totalAvailableCredits > 0 ? Math.round((totalCompletedCredits / totalAvailableCredits) * 100) : 0

  const searchResults = searchQuery
    ? allCourses.filter(
        (course) =>
          course.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : []

  if (loading) {
    return <div className="neo-card py-8 text-center">Loading courses...</div>
  }

  if (error) {
    return (
      <div className="neo-card border-2 border-incomplete bg-incomplete-subtle py-8 text-center font-bold text-incomplete">
        {error}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="neo-card">
        <h1>{degreeName}</h1>
        <h2>{catalogYear}</h2>
        <h2 className="text-2xl font-bold uppercase tracking-wider">Completed Courses</h2>
        <p className="text-sm text-muted-foreground mt-1">Track your progress toward degree completion</p>
        <div className="mt-4 pt-4 border-t-2 border-foreground grid grid-cols-1 gap-4">
          <div>
            <div className="text-3xl font-bold">{overallPercentage}%</div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Overall Progress</div>
          </div>
          <div>
            <div className="text-3xl font-bold">
              {totalCompletedCourses}/{allCourses.length}
            </div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Courses</div>
          </div>
          <div>
            <div className="text-3xl font-bold">
              {totalCompletedCredits}/{totalAvailableCredits}
            </div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Credits</div>
          </div>
        </div>
        <div className="mt-6 p-3 border-2 border-border bg-surface text-sm font-bold uppercase tracking-wide">
          Completed Selection: {totalCompletedCourses} courses, {totalCompletedCredits} credits
        </div>
      </div>
      <div className="lg:col-span-2 space-y-6">
        <div className="neo-card">
          <h3 className="text-lg font-bold uppercase tracking-wider mb-4">OPTION 1: SEARCH & ADD COURSE</h3>
          <input
            type="text"
            placeholder="Search by course code (e.g., CS101) or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border-2 border-foreground font-bold text-sm bg-background"
          />

          {searchQuery && (
            <div className="mt-4 space-y-2">
              {searchResults.length === 0 ? (
                <div className="p-3 text-muted-foreground text-center text-sm">No courses found</div>
              ) : (
                searchResults.map((course) => {
                  const isSelected = selectedCourses.has(course.id)
                  return (
                    <button
                      key={course.id}
                      onClick={() => toggleCourse(course.id)}
                      className={`w-full flex items-center justify-between p-3 border-2 font-bold text-left transition-all ${
                        isSelected
                          ? "border-completed bg-completed-subtle text-foreground shadow-sm"
                          : "border-border bg-surface hover:bg-surface-secondary"
                      }`}
                    >
                      <div className="flex-1">
                        <div className="font-bold uppercase">{course.code}</div>
                        <div className="text-sm text-muted-foreground">
                          {course.title} ({course.credits} credits)
                        </div>
                      </div>
                      <div className="ml-4 flex-shrink-0">
                        <div
                          className={`w-5 h-5 border-2 flex items-center justify-center ${isSelected ? "border-completed bg-completed" : "border-foreground"}`}
                        >
                          {isSelected && <span className="text-white font-bold text-xs">✓</span>}
                        </div>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="neo-card">
            <h3 className="text-lg font-bold uppercase tracking-wider">OPTION 2: SELECT BY CATEGORY</h3>
            <p className="text-sm text-muted-foreground mt-2">Click a category to see fulfilling courses</p>
          </div>

          {degreeCategories.length > 0 && (
            <div className="neo-card">
              <h4 className="font-bold uppercase tracking-wider mb-3 pb-2 border-b-2 border-foreground">
                Degree Requirements
              </h4>
              <div className="space-y-2">
                {degreeCategories.map((category) => {
                  const completion = getCategoryCompletion(category.id)
                  const isExpanded = expandedCategories.has(category.id)
                  const completionState =
                    completion.percentage === 100 ? "completed" : completion.percentage > 0 ? "partial" : "incomplete"
                  const courseIds = categoryToCourses.get(category.id) || []
                  const courses = allCourses.filter((c) => courseIds.includes(c.id))

                  return (
                    <div
                      key={category.id}
                      className={`border-2 transition-all ${
                        completionState === "completed"
                          ? "border-completed bg-completed-subtle"
                          : completionState === "partial"
                            ? "border-partially-completed bg-partially-completed-subtle"
                            : "border-incomplete bg-incomplete-subtle"
                      }`}
                    >
                      <button
                        onClick={() => toggleCategoryExpanded(category.id)}
                        className="w-full px-4 py-3 font-bold uppercase tracking-wider text-left hover:bg-opacity-75 transition-colors flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span>{category.name}</span>
                            {completionState === "completed" && (
                              <span className="text-completed font-bold">✓ COMPLETE</span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {completion.completed}/{completion.required} credits ({Math.round(completion.percentage)}%)
                          </div>
                        </div>
                        <span className="ml-4">{isExpanded ? "▼" : "▶"}</span>
                      </button>

                      {isExpanded && (
                        <div className="border-t-2 border-current p-4 space-y-2">
                          {courses.length === 0 ? (
                            <div className="text-muted-foreground text-sm">No courses available</div>
                          ) : (
                            courses.map((course) => {
                              const isSelected = selectedCourses.has(course.id)
                              return (
                                <button
                                  key={course.id}
                                  onClick={() => toggleCourse(course.id)}
                                  className={`w-full flex items-center justify-between p-3 border-2 font-bold text-left transition-all ${
                                    isSelected
                                      ? "border-completed bg-completed-subtle text-foreground shadow-sm"
                                      : "border-border bg-surface hover:bg-surface-secondary"
                                  }`}
                                >
                                  <div className="flex-1">
                                    <div className="font-bold uppercase">{course.code}</div>
                                    <div className="text-sm text-muted-foreground">
                                      {course.title} ({course.credits} credits)
                                    </div>
                                  </div>
                                  <div className="ml-4 flex-shrink-0">
                                    <div
                                      className={`w-5 h-5 border-2 flex items-center justify-center ${isSelected ? "border-completed bg-completed" : "border-foreground"}`}
                                    >
                                      {isSelected && <span className="text-white font-bold text-xs">✓</span>}
                                    </div>
                                  </div>
                                </button>
                              )
                            })
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {universityCategories.length > 0 && (
            <div className="neo-card">
              <h4 className="font-bold uppercase tracking-wider mb-3 pb-2 border-b-2 border-foreground">
                Spartan Studies Requirements
              </h4>
              <div className="space-y-2">
                {universityCategories.map((category) => {
                  const completion = getCategoryCompletion(category.id)
                  const isExpanded = expandedCategories.has(category.id)
                  const completionState =
                    completion.percentage === 100 ? "completed" : completion.percentage > 0 ? "partial" : "incomplete"
                  const courseIds = categoryToCourses.get(category.id) || []
                  const courses = allCourses.filter((c) => courseIds.includes(c.id))

                  return (
                    <div
                      key={category.id}
                      className={`border-2 transition-all ${
                        completionState === "completed"
                          ? "border-completed bg-completed-subtle"
                          : completionState === "partial"
                            ? "border-partially-completed bg-partially-completed-subtle"
                            : "border-incomplete bg-incomplete-subtle"
                      }`}
                    >
                      <button
                        onClick={() => toggleCategoryExpanded(category.id)}
                        className="w-full px-4 py-3 font-bold uppercase tracking-wider text-left hover:bg-opacity-75 transition-colors flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span>{category.name}</span>
                            {completionState === "completed" && (
                              <span className="text-completed font-bold">✓ COMPLETE</span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {completion.completed}/{completion.required} credits ({Math.round(completion.percentage)}%)
                          </div>
                        </div>
                        <span className="ml-4">{isExpanded ? "▼" : "▶"}</span>
                      </button>

                      {isExpanded && (
                        <div className="border-t-2 border-current p-4 space-y-2">
                          {courses.length === 0 ? (
                            <div className="text-muted-foreground text-sm">No courses available</div>
                          ) : (
                            courses.map((course) => {
                              const isSelected = selectedCourses.has(course.id)
                              return (
                                <button
                                  key={course.id}
                                  onClick={() => toggleCourse(course.id)}
                                  className={`w-full flex items-center justify-between p-3 border-2 font-bold text-left transition-all ${
                                    isSelected
                                      ? "border-completed bg-completed-subtle text-foreground shadow-sm"
                                      : "border-border bg-surface hover:bg-surface-secondary"
                                  }`}
                                >
                                  <div className="flex-1">
                                    <div className="font-bold uppercase">{course.code}</div>
                                    <div className="text-sm text-muted-foreground">
                                      {course.title} ({course.credits} credits)
                                    </div>
                                  </div>
                                  <div className="ml-4 flex-shrink-0">
                                    <div
                                      className={`w-5 h-5 border-2 flex items-center justify-center ${isSelected ? "border-completed bg-completed" : "border-foreground"}`}
                                    >
                                      {isSelected && <span className="text-white font-bold text-xs">✓</span>}
                                    </div>
                                  </div>
                                </button>
                              )
                            })
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
