"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"

interface UniversalCategory {
  id: string
  name: string
  description: string
  category_type: string
}

interface DegreeProgram {
  id: string
  code: string
  name: string
}

export default function AdminCategoryManager() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const [universalCategories, setUniversalCategories] = useState<UniversalCategory[]>([])
  const [degreePrograms, setDegreePrograms] = useState<DegreeProgram[]>([])
  const [newCategory, setNewCategory] = useState({ name: "", description: "", category_type: "general_education" })
  const [selectedDegree, setSelectedDegree] = useState("")
  const [categoryMapping, setCategoryMapping] = useState<{ category_id: string; min_credits: number }[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchCategories()
    fetchDegrees()
  }, [])

  const fetchCategories = async () => {
    const { data } = await supabase.from("universal_categories").select("*")
    if (data) setUniversalCategories(data)
  }

  const fetchDegrees = async () => {
    const { data } = await supabase.from("degree_programs").select("*")
    if (data) setDegreePrograms(data)
  }

  const addCategory = async () => {
    if (!newCategory.name) {
      alert("Category name is required")
      return
    }

    const { error } = await supabase.from("universal_categories").insert([newCategory])

    if (error) {
      alert(`Error adding category: ${error.message}`)
    } else {
      setNewCategory({ name: "", description: "", category_type: "general_education" })
      fetchCategories()
    }
  }

  const attachCategoryToDegree = async () => {
    if (!selectedDegree || categoryMapping.length === 0) {
      alert("Please select a degree and categories")
      return
    }

    setLoading(true)
    const inserts = categoryMapping.map((cm) => ({
      degree_program_id: selectedDegree,
      universal_category_id: cm.category_id,
      min_credits_required: cm.min_credits,
    }))

    const { error } = await supabase.from("degree_category_requirements").insert(inserts)

    if (error) {
      alert(`Error mapping categories: ${error.message}`)
    } else {
      alert("Categories attached to degree successfully!")
      setCategoryMapping([])
    }
    setLoading(false)
  }

  return (
    <div className="p-6 bg-white border-4 border-black">
      <h2 className="text-2xl font-bold mb-6 tracking-wider">UNIVERSAL CATEGORY MANAGER</h2>

      {/* Add New Category */}
      <div className="mb-8 p-4 border-2 border-black">
        <h3 className="text-lg font-bold mb-4">ADD NEW CATEGORY</h3>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Category name (e.g., Spartan Studies First Year Requirement)"
            value={newCategory.name}
            onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
            className="w-full p-2 border-2 border-black font-mono"
          />
          <textarea
            placeholder="Description"
            value={newCategory.description}
            onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
            className="w-full p-2 border-2 border-black font-mono"
            rows={3}
          />
          <select
            value={newCategory.category_type}
            onChange={(e) => setNewCategory({ ...newCategory, category_type: e.target.value })}
            className="w-full p-2 border-2 border-black font-mono"
          >
            <option value="general_education">General Education</option>
            <option value="core">Core Requirement</option>
            <option value="elective">Elective</option>
            <option value="concentration">Concentration</option>
          </select>
          <button
            onClick={addCategory}
            className="w-full p-3 bg-[#d0012b] text-white font-bold tracking-wider border-2 border-black hover:bg-red-700"
          >
            ADD CATEGORY
          </button>
        </div>
      </div>

      {/* Display Existing Categories */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-4">EXISTING CATEGORIES ({universalCategories.length})</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto border-2 border-black p-4">
          {universalCategories.map((cat) => (
            <div key={cat.id} className="p-3 border-l-4 border-[#d0012b]">
              <div className="font-bold">{cat.name}</div>
              <div className="text-sm text-gray-700">{cat.description}</div>
              <div className="text-xs uppercase tracking-wide mt-1">Type: {cat.category_type}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Attach Categories to Degree */}
      <div className="p-4 border-2 border-black">
        <h3 className="text-lg font-bold mb-4">ATTACH CATEGORIES TO DEGREE</h3>
        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">SELECT DEGREE PROGRAM</label>
          <select
            value={selectedDegree}
            onChange={(e) => setSelectedDegree(e.target.value)}
            className="w-full p-2 border-2 border-black font-mono"
          >
            <option value="">-- Select Degree --</option>
            {degreePrograms.map((deg) => (
              <option key={deg.id} value={deg.id}>
                {deg.code} - {deg.name}
              </option>
            ))}
          </select>
        </div>

        {selectedDegree && (
          <div>
            <label className="block text-sm font-bold mb-2">SELECT CATEGORIES & SET CREDIT REQUIREMENTS</label>
            <div className="space-y-2 border-2 border-black p-3 max-h-48 overflow-y-auto mb-4">
              {universalCategories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-3 pb-2 border-b border-gray-300">
                  <input
                    type="checkbox"
                    id={cat.id}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setCategoryMapping([...categoryMapping, { category_id: cat.id, min_credits: 0 }])
                      } else {
                        setCategoryMapping(categoryMapping.filter((c) => c.category_id !== cat.id))
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <label htmlFor={cat.id} className="flex-1 font-mono text-sm cursor-pointer">
                    {cat.name}
                  </label>
                  {categoryMapping.find((c) => c.category_id === cat.id) && (
                    <input
                      type="number"
                      min="0"
                      max="12"
                      placeholder="Credits"
                      onChange={(e) => {
                        setCategoryMapping(
                          categoryMapping.map((c) =>
                            c.category_id === cat.id ? { ...c, min_credits: Number.parseInt(e.target.value) || 0 } : c,
                          ),
                        )
                      }}
                      className="w-16 p-1 border-2 border-black font-mono text-sm"
                    />
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={attachCategoryToDegree}
              disabled={loading}
              className="w-full p-3 bg-[#d0012b] text-white font-bold tracking-wider border-2 border-black hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "ATTACHING..." : "ATTACH CATEGORIES TO DEGREE"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
