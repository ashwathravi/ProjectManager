import { Project, Task, Document } from '@/types/project'

export interface ExportData {
  projects: Project[]
  tasks: Task[]
  documents: Document[]
  exportDate: string
  version: string
}

export class StorageManager {
  private static readonly STORAGE_KEY = 'project-management-data'
  private static readonly VERSION = '1.0.0'

  static saveToLocalStorage(data: ExportData): void {
    try {
      const serializedData = JSON.stringify(data)
      localStorage.setItem(this.STORAGE_KEY, serializedData)
    } catch (error) {
      console.error('Failed to save data to localStorage:', error)
    }
  }

  static loadFromLocalStorage(): ExportData | null {
    try {
      const serializedData = localStorage.getItem(this.STORAGE_KEY)
      if (!serializedData) return null
      
      const data = JSON.parse(serializedData)
      return data
    } catch (error) {
      console.error('Failed to load data from localStorage:', error)
      return null
    }
  }

  static exportToFile(data: ExportData, filename?: string): void {
    const defaultFilename = `project-data-${new Date().toISOString().split('T')[0]}.json`
    const finalFilename = filename || defaultFilename
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { 
      type: 'application/json' 
    })
    
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = finalFilename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  static importFromFile(file: File): Promise<ExportData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string)
          
          // Validate the data structure
          if (!this.validateExportData(data)) {
            throw new Error('Invalid data format')
          }
          
          resolve(data)
        } catch (error) {
          reject(new Error('Failed to parse JSON file'))
        }
      }
      
      reader.onerror = () => {
        reject(new Error('Failed to read file'))
      }
      
      reader.readAsText(file)
    })
  }

  private static validateExportData(data: any): data is ExportData {
    return (
      data &&
      Array.isArray(data.projects) &&
      Array.isArray(data.tasks) &&
      Array.isArray(data.documents) &&
      typeof data.exportDate === 'string' &&
      typeof data.version === 'string'
    )
  }

  static createExportData(projects: Project[], tasks: Task[], documents: Document[]): ExportData {
    return {
      projects,
      tasks,
      documents,
      exportDate: new Date().toISOString(),
      version: this.VERSION
    }
  }
}