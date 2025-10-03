"use client"

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Download, Upload, FileText, AlertCircle, Check } from 'lucide-react'
import { StorageManager, ExportData } from '@/lib/storage'
import { Project, Task, Document } from '@/types/project'

interface ExportImportProps {
  projects: Project[]
  tasks: Task[]
  documents: Document[]
  onDataImported: () => void
}

export function ExportImport({ projects, tasks, documents, onDataImported }: ExportImportProps) {
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [exportFilename, setExportFilename] = useState('')
  const [importFile, setImportFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = async () => {
    setLoading(true)
    try {
      const exportData = StorageManager.createExportData(projects, tasks, documents)
      
      // Save to localStorage first
      StorageManager.saveToLocalStorage(exportData)
      
      // Then export to file
      StorageManager.exportToFile(exportData, exportFilename || undefined)
      
      setMessage({ type: 'success', text: 'Data exported successfully!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to export data' })
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!importFile) return

    setLoading(true)
    try {
      const importData = await StorageManager.importFromFile(importFile)
      
      // Import projects first
      for (const project of importData.projects) {
        await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: project.title,
            description: project.description,
            quarter: project.quarter,
            timeAllocation: project.timeAllocation,
            color: project.color,
            status: project.status,
            displayOrder: project.displayOrder
          })
        })
      }

      // Get the created projects to map IDs
      const createdProjects = await fetch('/api/projects').then(res => res.json())
      
      // Import tasks with correct project IDs
      for (const task of importData.tasks) {
        const matchingProject = createdProjects.find((p: Project) => 
          p.title === task.project?.title
        )
        
        if (matchingProject) {
          await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: task.title,
              description: task.description,
              priority: task.priority,
              status: task.status,
              assignedTo: task.assignedTo,
              dueDate: task.dueDate,
              order: task.order,
              estimatedHours: task.estimatedHours,
              projectId: matchingProject.id
            })
          })
        }
      }

      // Save to localStorage
      StorageManager.saveToLocalStorage(importData)
      
      setMessage({ type: 'success', text: 'Data imported successfully!' })
      onDataImported()
      setIsImportOpen(false)
      setImportFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to import data' })
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type === 'application/json') {
      setImportFile(file)
    } else {
      setMessage({ type: 'error', text: 'Please select a valid JSON file' })
    }
  }

  return (
    <div className="flex gap-2">
      {/* Export Dialog */}
      <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Data
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="filename">Filename (optional)</Label>
              <Input
                id="filename"
                placeholder="project-data.json"
                value={exportFilename}
                onChange={(e) => setExportFilename(e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="text-sm text-gray-600">
              <p>This will export all your projects, tasks, and documents to a JSON file.</p>
              <p className="mt-1">The data will also be saved to your browser's local storage.</p>
            </div>

            {message && (
              <Alert className={message.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                <Check className="h-4 w-4" />
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsExportOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleExport} disabled={loading}>
                {loading ? 'Exporting...' : 'Export Data'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Upload className="h-4 w-4" />
            Import
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Data
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="file">Select JSON File</Label>
              <Input
                ref={fileInputRef}
                id="file"
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="mt-1"
              />
            </div>

            {importFile && (
              <Card className="p-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium">{importFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(importFile.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
              </Card>
            )}

            <div className="text-sm text-gray-600">
              <p>Import projects, tasks, and documents from a JSON file.</p>
              <p className="mt-1 text-orange-600">
                <AlertCircle className="h-4 w-4 inline mr-1" />
                Warning: This will add to existing data, not replace it.
              </p>
            </div>

            {message && (
              <Alert className={message.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                {message.type === 'success' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsImportOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleImport} disabled={!importFile || loading}>
                {loading ? 'Importing...' : 'Import Data'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}