"use client"

import { useState, useEffect } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Plus, Clock, User, AlertTriangle, GripVertical, Edit } from 'lucide-react'
import { ProjectDialog } from '@/components/project-dialog'
import { TaskDialog } from '@/components/task-dialog'
import { DocumentUpload } from '@/components/document-upload'
import { AITaskSuggestions } from '@/components/ai-task-suggestions'
import { Project, Task, ProjectStatus, TaskPriority, TaskStatus } from '@/types/project'

interface SortableProjectCardProps {
  project: Project
  onProjectClick: (projectId: string) => void
  onAddTask: (projectId: string) => void
  onTaskCreated: () => void
  onEditTask: (taskId: string) => void
}

function SortableProjectCard({ project, onProjectClick, onAddTask, onTaskCreated, onEditTask }: SortableProjectCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'LOW': return 'bg-green-100 text-green-800'
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800'
      case 'HIGH': return 'bg-orange-100 text-orange-800'
      case 'URGENT': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'TODO': return 'bg-gray-100 text-gray-800'
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800'
      case 'REVIEW': return 'bg-purple-100 text-purple-800'
      case 'COMPLETED': return 'bg-green-100 text-green-800'
      case 'BLOCKED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getProjectStatusColor = (status: ProjectStatus) => {
    switch (status) {
      case 'PLANNING': return 'bg-gray-100 text-gray-800'
      case 'ACTIVE': return 'bg-green-100 text-green-800'
      case 'ON_HOLD': return 'bg-yellow-100 text-yellow-800'
      case 'COMPLETED': return 'bg-blue-100 text-blue-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const calculateProjectProgress = (project: Project) => {
    if (!project.tasks || project.tasks.length === 0) return 0
    const completedTasks = project.tasks.filter(task => task.status === 'COMPLETED').length
    return Math.round((completedTasks / project.tasks.length) * 100)
  }

  return (
    <Card 
      ref={setNodeRef} 
      style={style}
      className={`h-fit ${isDragging ? 'opacity-50 shadow-lg' : ''}`}
    >
      <CardHeader 
        className="pb-3 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => onProjectClick(project.id)}
      >
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-2 flex-1">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
            >
              <GripVertical className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg font-semibold">{project.title}</CardTitle>
              <p className="text-sm text-gray-600 mt-1">{project.quarter}</p>
            </div>
          </div>
          <Badge className={getProjectStatusColor(project.status)}>
            {project.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Project Info */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Time Allocation</span>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span className="font-medium">{project.timeAllocation}%</span>
            </div>
          </div>
          
          <Progress value={project.timeAllocation} className="h-2" />
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium">{calculateProjectProgress(project)}%</span>
          </div>
          
          <Progress value={calculateProjectProgress(project)} className="h-2" />
        </div>

        {/* Tasks */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Tasks</span>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation()
                onAddTask(project.id)
              }}
              className="h-6 w-6 p-0"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {project.tasks?.slice(0, 5).map((task) => (
              <div 
                key={task.id} 
                className="p-2 bg-white rounded border text-sm space-y-1"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{task.title}</span>
                      {task.assignedTo && (
                        <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                          <User className="h-3 w-3" />
                          <span className="font-medium">{task.assignedTo}</span>
                        </div>
                      )}
                    </div>
                    {task.dueDate && (
                      <div className="text-xs text-gray-500 mt-1">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${getPriorityColor(task.priority)}`}
                    >
                      {task.priority}
                    </Badge>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation()
                        onEditTask(task.id)
                      }}
                      className="h-6 w-6 p-0 hover:bg-gray-100"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                  <Badge variant="outline" className={getStatusColor(task.status)}>
                    {task.status}
                  </Badge>
                  {task.estimatedHours && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{task.estimatedHours}h</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {project.tasks && project.tasks.length > 5 && (
              <div className="text-xs text-gray-500 text-center py-1">
                +{project.tasks.length - 5} more tasks
              </div>
            )}
            
            {!project.tasks || project.tasks.length === 0 && (
              <div className="text-xs text-gray-400 text-center py-2">
                No tasks yet
              </div>
            )}
          </div>
        </div>

        {/* Document Management */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Documents</span>
            <div className="flex items-center gap-1">
              <DocumentUpload 
                projectId={project.id}
                onDocumentUploaded={onTaskCreated}
                documents={project.documents}
              />
            </div>
          </div>
          
          {project.documents && project.documents.length > 0 && (
            <div className="text-xs text-gray-500">
              {project.documents.length} document(s) uploaded
            </div>
          )}
          
          {project.documents && project.documents.length > 0 && (
            <AITaskSuggestions 
              projectId={project.id}
              onTasksCreated={onTaskCreated}
              documents={project.documents}
            />
          )}
        </div>

        {/* Project Description */}
        {project.description && (
          <p className="text-sm text-gray-600 line-clamp-2">
            {project.description}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

interface DraggableProjectsProps {
  projects: Project[]
  onProjectsReorder: (projects: Project[]) => void
  onAddProject: () => void
  onTaskCreated: () => void
  onEditTask: (taskId: string) => void
}

export function DraggableProjects({ 
  projects, 
  onProjectsReorder, 
  onAddProject, 
  onTaskCreated,
  onEditTask
}: DraggableProjectsProps) {
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false)
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)

  // Listen for add-project event from main page
  useEffect(() => {
    const handleAddProject = () => {
      setIsProjectDialogOpen(true)
    }
    
    window.addEventListener('add-project', handleAddProject)
    return () => {
      window.removeEventListener('add-project', handleAddProject)
    }
  }, [])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (active.id !== over?.id) {
      const oldIndex = projects.findIndex(project => project.id === active.id)
      const newIndex = projects.findIndex(project => project.id === over?.id)
      
      const reorderedProjects = arrayMove(projects, oldIndex, newIndex)
      
      // Update displayOrder in backend
      reorderedProjects.forEach((project, index) => {
        fetch(`/api/projects/${project.id}/order`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ displayOrder: index })
        })
      })
      
      onProjectsReorder(reorderedProjects)
    }
  }

  const handleProjectClick = (projectId: string) => {
    setSelectedProject(projectId)
  }

  const handleAddTask = (projectId: string) => {
    setSelectedProject(projectId)
    setIsTaskDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Draggable Projects Grid */}
      {projects.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={projects.map(p => p.id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {projects.map((project) => (
                <SortableProjectCard
                  key={project.id}
                  project={project}
                  onProjectClick={handleProjectClick}
                  onAddTask={handleAddTask}
                  onTaskCreated={onTaskCreated}
                  onEditTask={onEditTask}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <AlertTriangle className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
          <p className="text-gray-600 mb-4">Create your first project to get started</p>
          <Button onClick={() => setIsProjectDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Project
          </Button>
        </div>
      )}

      {/* Dialogs */}
      <ProjectDialog
        open={isProjectDialogOpen}
        onOpenChange={setIsProjectDialogOpen}
        onProjectCreated={onTaskCreated}
      />
      
      <TaskDialog
        open={isTaskDialogOpen}
        onOpenChange={setIsTaskDialogOpen}
        projectId={selectedProject}
        onTaskCreated={onTaskCreated}
      />
    </div>
  )
}