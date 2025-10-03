"use client"

import { useState, useEffect } from 'react'
import { Project, Task, ProjectStatus, TaskPriority, TaskStatus } from '@/types/project'
import { DraggableProjects } from '@/components/draggable-projects'
import { ExportImport } from '@/components/export-import'
import { WeeklyCapacityManager } from '@/components/weekly-capacity'
import { WeeklySchedule } from '@/components/weekly-schedule'
import { TaskGroupView } from '@/components/task-group-view'
import { TimelineView } from '@/components/timeline-view'
import { ProjectOverview } from '@/components/project-overview'
import { TaskKanban } from '@/components/task-kanban'
import { ViewSwitcher, ViewMode } from '@/components/view-switcher'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [currentView, setCurrentView] = useState<ViewMode>('kanban')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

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
          />
        )
      
      case 'timeline':
        return (
          <TimelineView 
            tasks={tasks}
            projects={projects}
          />
        )
      
      case 'overview':
        return (
          <ProjectOverview 
            projects={projects}
            tasks={tasks}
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
          />
        )
      
      case 'task-kanban':
        return (
          <TaskKanban 
            tasks={tasks}
            projects={projects}
            onTaskMove={handleTaskMove}
            onTaskClick={(taskId) => {
              // Handle task click if needed
            }}
            onAddTask={() => {
              // Open task dialog
              const event = new CustomEvent('add-task')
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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col space-y-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Project Management Board</h1>
              <p className="text-gray-600 mt-2">Visualize your quarterly projects and tasks</p>
            </div>
            <Button 
              onClick={handleAddProject}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Project
            </Button>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 p-4 bg-white rounded-lg border">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Quick Actions:</span>
            </div>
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

        {/* View Switcher */}
        <ViewSwitcher 
          currentView={currentView}
          onViewChange={setCurrentView}
          onAddProject={handleAddProject}
        />

        {/* Current View */}
        <div className="mt-6">
          {renderCurrentView()}
        </div>
      </div>
    </div>
  )
}