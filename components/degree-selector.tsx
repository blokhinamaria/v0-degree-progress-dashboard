"use client"

import { useState, useEffect } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"

interface DegreeSelectorProps {
  onSelect: (degreeId: string, dgreeName: string, catalogYearId: string, catalogYear: string, semester: string) => void
  supabase: SupabaseClient
}

export default function DegreeSelector({ onSelect, supabase }: DegreeSelectorProps) {
  const [degrees, setDegrees] = useState<any[]>([])
  const [selectedDegree, setSelectedDegree] = useState<string>('')
  const [catalogYears, setCatalogYears] = useState<any[]>([])
  const [selectedCatalogYearId, setSelectedCatalogYearId] = useState<string>("")
  const [semester, setSemester] = useState<string>("Spring")
  const [year, setYear] = useState<string>(new Date().getFullYear().toString())
  const [loading, setLoading] = useState(true)

  // Fetch degree programs
  useEffect(() => {
    const fetchDegrees = async () => {
      try {
        const { data, error } = await supabase.from("degree_programs").select("id, name, code").order("name")

        if (error) throw error
        setDegrees(data || [])
        setLoading(false)
      } catch (error) {
        console.error("[v0] Error fetching degrees:", error)
        setLoading(false)
      }
    }

    fetchDegrees()
  }, [supabase])

  // Fetch catalog years when degree is selected
  useEffect(() => {
    if (!selectedDegree) {
      setCatalogYears([])
      setSelectedCatalogYearId("")
      return
    }

    const fetchCatalogYears = async () => {
      try {
        const { data, error } = await supabase
          .from("catalog_years")
          .select("id, year")
          .eq("degree_program_id", selectedDegree)
          .order("year", { ascending: false })

        if (error) throw error
        setCatalogYears(data || [])
      } catch (error) {
        console.error("[v0] Error fetching catalog years:", error)
      }
    }

    fetchCatalogYears()
  }, [selectedDegree, supabase])

  const handleContinue = () => {
    if (selectedDegree && selectedCatalogYearId) {
      const degreeObj = degrees.find(d => d.id === selectedDegree)
      const yearObj = catalogYears.find(y => y.id === selectedCatalogYearId)
      const graduationSemester = `${semester} ${year}`
      onSelect(selectedDegree, degreeObj.name, selectedCatalogYearId, yearObj.year, graduationSemester)
    }
  }

  return (
    <div className="neo-card space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase tracking-wider">Select Your Degree</h2>
        <p className="text-muted-foreground mt-2">Choose your program and catalog year to get started</p>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading degree programs...</div>
      ) : (
        <div className="space-y-4">
          {/* Degree Program Selection */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wide mb-2">Degree Program</label>
            <select value={selectedDegree} onChange={(e) => setSelectedDegree(e.target.value)} className="neo-input">
              <option value="">Select a degree program...</option>
              {degrees.map((degree) => (
                <option key={degree.id} value={degree.id}>
                  {degree.name} ({degree.code})
                </option>
              ))}
            </select>
          </div>

          {/* Catalog Year Selection */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wide mb-2">Catalog Year</label>
            <select
              value={selectedCatalogYearId}
              onChange={(e) => setSelectedCatalogYearId(e.target.value)}
              className="neo-input"
              disabled={!selectedDegree}
            >
              <option value="">Select a catalog year...</option>
              {catalogYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.year}
                </option>
              ))}
            </select>
          </div>

          {/* Graduation Semester */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wide mb-2">Expected Graduation</label>
            <div className="flex gap-4">
              <select value={semester} onChange={(e) => setSemester(e.target.value)} className="neo-input flex-1">
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
                <option value="Fall">Fall</option>
              </select>
              <select value={year} onChange={(e) => setYear(e.target.value)} className="neo-input flex-1">
                {[...Array(5)].map((_, i) => {
                  const y = new Date().getFullYear() + i
                  return (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  )
                })}
              </select>
            </div>
          </div>

          {/* Continue Button */}
          <button
            onClick={handleContinue}
            disabled={!selectedDegree || !selectedCatalogYearId}
            className="neo-button w-full disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            Continue to Dashboard
          </button>
        </div>
      )}
    </div>
  )
}
