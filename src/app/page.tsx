"use client"

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { LandingPage } from '@/components/landing-page'
import { Project, Task, ProjectStatus, TaskPriority, TaskStatus } from '@/types/project'
import { DraggableProjects } from '@/components/draggable-projects'
import { ExportImport } from '@/components/export-import'
import { WeeklyCapacityManager } from '@/components/weekly-capacity'
import { WeeklySchedule } from '@/components/weekly-schedule'
import { TaskGroupView } from '@/components/task-group-view'
import { TimelineView } from '@/components/timeline-view'
import { ProjectOverview } from '@/components/project-overview'
import { TaskKanban } from '@/components/task-kanban'
import { TaskDialog } from '@/components/task-dialog'
import { ViewSwitcher, ViewMode } from '@/components/view-switcher'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Plus, LogOut } from 'lucide-react'

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth()
  
  // Show landing page if not authenticated or still loading
  if (isLoading || !isAuthenticated) {
    return <LandingPage />
  }
  
  return <AuthenticatedApp />
}

function AuthenticatedApp() {
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [currentView, setCurrentView] = useState<ViewMode>('kanban')
  const [loading, setLoading] = useState(true)
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  useEffect(() => {
    fetchData()
    
    // Listen for add-task event
    const handleAddTask = (event: CustomEvent) => {
      setSelectedProjectId(event.detail?.projectId || null)
      setEditingTask(null)
      setIsTaskDialogOpen(true)
    }
    
    // Listen for edit-task event
    const handleEditTask = (event: CustomEvent) => {
      const taskId = event.detail?.taskId
      const task = tasks.find(t => t.id === taskId)
      if (task) {
        setEditingTask(task)
        setSelectedProjectId(task.projectId)
        setIsTaskDialogOpen(true)
      }
    }
    
    window.addEventListener('add-task', handleAddTask as EventListener)
    window.addEventListener('edit-task', handleEditTask as EventListener)
    
    return () => {
      window.removeEventListener('add-task', handleAddTask as EventListener)
      window.removeEventListener('edit-task', handleEditTask as EventListener)
    }
  }, [tasks])

  const fetchData = async () => {
    try {
      const [projectsResponse, tasksResponse] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/tasks')
      ])

      if (projectsResponse.ok && tasksResponse.ok) {
        const projectsData = await projectsResponse.json()
        const tasksData = await tasksResponse.json()
        
        setProjects(projectsData)
        setTasks(tasksData)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleProjectsReorder = (reorderedProjects: Project[]) => {
    setProjects(reorderedProjects)
  }

  const handleTaskMove = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        fetchData()
      }
    } catch (error) {
      console.error('Failed to update task status:', error)
    }
  }

  const handleAddProject = () => {
    const event = new CustomEvent('add-project')
    window.dispatchEvent(event)
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'kanban':
        return (
          <DraggableProjects 
            projects={projects}
            onProjectsReorder={handleProjectsReorder}
            onAddProject={() => {}}
            onTaskCreated={fetchData}
            onEditTask={(taskId) => {
              const event = new CustomEvent('edit-task', { detail: { taskId } })
              window.dispatchEvent(event)
            }}
          />
        )
      
      case 'timeline':
        return (
          <TimelineView 
            tasks={tasks}
            projects={projects}
            onEditTask={(taskId) => {
              const event = new CustomEvent('edit-task', { detail: { taskId } })
              window.dispatchEvent(event)
            }}
          />
        )
      
      case 'overview':
        return (
          <ProjectOverview 
            projects={projects}
            tasks={tasks}
            onEditTask={(taskId) => {
              const event = new CustomEvent('edit-task', { detail: { taskId } })
              window.dispatchEvent(event)
            }}
          />
        )
      
      case 'task-group':
        return (
          <TaskGroupView 
            tasks={tasks}
            projects={projects}
            onAddTask={(projectId) => {
              // Open task dialog for this project
              const event = new CustomEvent('add-task', { detail: { projectId } })
              window.dispatchEvent(event)
            }}
            onTaskCreated={fetchData}
            onEditTask={(taskId) => {
              const event = new CustomEvent('edit-task', { detail: { taskId } })
              window.dispatchEvent(event)
            }}
          />
        )
      
      case 'task-kanban':
        return (
          <TaskKanban 
            tasks={tasks}
            projects={projects}
            onTaskMove={handleTaskMove}
            onTaskClick={(taskId) => {
              // Open task dialog for editing
              const event = new CustomEvent('edit-task', { detail: { taskId } })
              window.dispatchEvent(event)
            }}
            onAddTask={() => {
              // Open task dialog
              const event = new CustomEvent('add-task')
              window.dispatchEvent(event)
            }}
            onEditTask={(taskId) => {
              const event = new CustomEvent('edit-task', { detail: { taskId } })
              window.dispatchEvent(event)
            }}
          />
        )
      
      default:
        return (
          <DraggableProjects 
            projects={projects}
            onProjectsReorder={handleProjectsReorder}
            onAddProject={() => {}}
            onTaskCreated={fetchData}
          />
        )
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Project Management Board</h1>
              <p className="text-gray-600 mt-2">Visualize your quarterly projects and tasks</p>
            </div>
            <div className="flex items-center gap-2 self-start">
              <Button 
                onClick={handleAddProject}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Project
              </Button>
              <Button 
                onClick={() => window.location.href = '/api/logout'}
                variant="outline"
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </Button>
            </div>
          </div>
        </header>

        {/* Quick Actions Bar */}
        <div className="mb-6">
          <Card className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Quick Actions:</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <WeeklyCapacityManager onCapacityChange={() => {}} />
                <WeeklySchedule tasks={tasks} projects={projects} />
                <ExportImport 
                  projects={projects}
                  tasks={tasks}
                  documents={[]}
                  onDataImported={fetchData}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* View Switcher */}
        <ViewSwitcher 
          currentView={currentView}
          onViewChange={setCurrentView}
        />

        {/* Current View */}
        <div className="mt-6">
          {renderCurrentView()}
        </div>

        {/* Task Dialog */}
        <TaskDialog
          open={isTaskDialogOpen}
          onOpenChange={setIsTaskDialogOpen}
          projectId={selectedProjectId}
          task={editingTask}
          onTaskCreated={() => {
            fetchData()
            setIsTaskDialogOpen(false)
            setEditingTask(null)
            setSelectedProjectId(null)
          }}
        />
      </div>
    </div>
  )
}