"use client"

import type React from "react"

import { useState, useRef } from "react"

interface ExportData {
  degreeId: string | null
  catalogYearId: string | null
  graduationSemester: string | null
  exportedAt: string
  version: string
}

interface DataImportExportProps {
  mode: "import" | "export"
  onImport?: (data: any) => void
  degreeId?: string | null
  catalogYearId?: string | null
  graduationSemester?: string | null
}

export default function DataImportExport({
  mode,
  onImport,
  degreeId,
  catalogYearId,
  graduationSemester,
}: DataImportExportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string>("")

  const handleExport = () => {
    const data: ExportData = {
      degreeId,
      catalogYearId,
      graduationSemester,
      exportedAt: new Date().toISOString(),
      version: "1.0",
    }

    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `degree-progress-${new Date().getTime()}.json`
    link.click()
    URL.revokeObjectURL(url)

    setMessage("Data exported successfully!")
    setTimeout(() => setMessage(""), 3000)
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const content = await file.text()
      const data = JSON.parse(content)

      if (data.version !== "1.0") {
        setMessage("Invalid data version. Please export from a compatible version.")
        setTimeout(() => setMessage(""), 3000)
        return
      }

      if (data.degreeId && data.catalogYearId && onImport) {
        onImport(data)
        setMessage("Data imported successfully! Restoring your progress...")
        setTimeout(() => setMessage(""), 3000)
      } else {
        setMessage("Invalid data format. Missing required fields.")
        setTimeout(() => setMessage(""), 3000)
      }
    } catch (error) {
      console.error("[v0] Import error:", error)
      setMessage("Error reading file. Please ensure it's a valid JSON export.")
      setTimeout(() => setMessage(""), 3000)
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div>
      {mode === "export" ? (
        <div className="neo-card">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold uppercase tracking-wider">Export Data</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Save your progress and import it later to resume planning
              </p>
            </div>
            <button onClick={handleExport} className="neo-button text-sm whitespace-nowrap">
              Export JSON
            </button>
          </div>
          {message && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 text-green-700 font-bold text-sm">
              {message}
            </div>
          )}
        </div>
      ) : (
        <div className="neo-card">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold uppercase tracking-wider">Import Data</h3>
              <p className="text-sm text-muted-foreground mt-1">Restore your previous degree selection and settings</p>
            </div>
            <button onClick={triggerFileInput} className="neo-button text-sm whitespace-nowrap">
              Import JSON
            </button>
          </div>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          {message && (
            <div
              className={`mt-4 p-3 border font-bold text-sm ${
                message.includes("successfully") || message.includes("Restoring")
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {message}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
