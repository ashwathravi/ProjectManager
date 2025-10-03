"use client"

import { useState } from 'react'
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
import { ChevronDown, ChevronRight, Clock, User, Plus, Edit, GripVertical } from 'lucide-react'
import { Task, Project, TaskStatus } from '@/types/project'

interface TaskGroupViewProps {
  tasks: Task[]
  projects: Project[]
  onAddTask: (projectId: string) => void
  onTaskCreated: () => void
  onEditTask: (taskId: string) => void
}

interface SortableTaskCardProps {
  task: Task
  project: Project
  onEditTask: (taskId: string) => void
}

function SortableTaskCard({ task, project, onEditTask }: SortableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'bg-green-100 text-green-800'
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800'
      case 'HIGH': return 'bg-orange-100 text-orange-800'
      case 'URGENT': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={`p-3 bg-white rounded border border-gray-200 hover:shadow-sm transition-shadow ${isDragging ? 'opacity-50 shadow-lg' : ''}`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-start gap-2 flex-1">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded mt-0.5"
          >
            <GripVertical className="h-3 w-3 text-gray-400" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-sm">{task.title}</h4>
            {project && (
              <p className="text-xs text-gray-600 mt-1">{project.title}</p>
            )}
            {task.assignedTo && (
              <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded mt-1">
                <User className="h-3 w-3" />
                <span className="font-medium">{task.assignedTo}</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </Badge>
          <Button 
            size="sm" 
            variant="ghost"
            onClick={() => onEditTask(task.id)}
            className="h-6 w-6 p-0 hover:bg-gray-100"
          >
            <Edit className="h-3 w-3" />
          </Button>
        </div>
      </div>
      
      <div className="flex items-center gap-3 text-xs text-gray-500">
        {task.estimatedHours && (
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{task.estimatedHours}h</span>
          </div>
        )}
        {task.dueDate && (
          <div>
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </div>
        )}
      </div>

      {task.description && (
        <p className="text-xs text-gray-600 mt-2 line-clamp-2">
          {task.description}
        </p>
      )}
    </div>
  )
}

interface StatusGroup {
  status: TaskStatus
  title: string
  color: string
  tasks: Task[]
}

export function TaskGroupView({ tasks, projects, onAddTask, onTaskCreated, onEditTask }: TaskGroupViewProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<TaskStatus, boolean>>({
    [TaskStatus.TODO]: true,
    [TaskStatus.IN_PROGRESS]: true,
    [TaskStatus.REVIEW]: false,
    [TaskStatus.COMPLETED]: false,
    [TaskStatus.BLOCKED]: true
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const toggleGroup = (status: TaskStatus) => {
    setExpandedGroups(prev => ({
      ...prev,
      [status]: !prev[status]
    }))
  }

  const getStatusGroups = (): StatusGroup[] => {
    const groups: Record<TaskStatus, Task[]> = {
      [TaskStatus.TODO]: [],
      [TaskStatus.IN_PROGRESS]: [],
      [TaskStatus.REVIEW]: [],
      [TaskStatus.COMPLETED]: [],
      [TaskStatus.BLOCKED]: []
    }

    tasks.forEach(task => {
      groups[task.status].push(task)
    })

    return [
      {
        status: TaskStatus.TODO,
        title: 'To Do',
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        tasks: groups[TaskStatus.TODO]
      },
      {
        status: TaskStatus.IN_PROGRESS,
        title: 'In Progress',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        tasks: groups[TaskStatus.IN_PROGRESS]
      },
      {
        status: TaskStatus.REVIEW,
        title: 'Review',
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        tasks: groups[TaskStatus.REVIEW]
      },
      {
        status: TaskStatus.COMPLETED,
        title: 'Completed',
        color: 'bg-green-100 text-green-800 border-green-200',
        tasks: groups[TaskStatus.COMPLETED]
      },
      {
        status: TaskStatus.BLOCKED,
        title: 'Blocked',
        color: 'bg-red-100 text-red-800 border-red-200',
        tasks: groups[TaskStatus.BLOCKED]
      }
    ]
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) return

    const activeId = active.id.toString()
    const overId = over.id.toString()

    // Find the task being dragged
    const draggedTask = tasks.find(t => t.id === activeId)
    if (!draggedTask) return

    // Check if we're dropping over a task (reordering) or a column (changing status)
    const overTask = tasks.find(t => t.id === overId)
    
    if (overTask) {
      // Moving to a different column (changing status)
      if (draggedTask.status !== overTask.status) {
        // Update task status via API
        fetch(`/api/tasks/${activeId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: overTask.status }),
        }).then(() => {
          onTaskCreated() // Refresh data
        })
      }
    }
  }

  const getProjectByTask = (task: Task) => {
    return projects.find(p => p.id === task.projectId)
  }

  const statusGroups = getStatusGroups()

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Task Status Overview</h2>
          <div className="text-sm text-gray-600">
            {tasks.length} total tasks
          </div>
        </div>

        <div className="grid gap-4">
          {statusGroups.map((group) => (
            <Card key={group.status} className={`border-l-4 ${group.color.replace('text', 'border').replace('bg', '')}`}>
              <CardHeader 
                className="pb-3 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleGroup(group.status)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {expandedGroups[group.status] ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                    <CardTitle className="text-lg">{group.title}</CardTitle>
                    <Badge variant="secondary" className={group.color}>
                      {group.tasks.length}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              {expandedGroups[group.status] && (
                <CardContent className="pt-0">
                  {group.tasks.length > 0 ? (
                    <SortableContext items={group.tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-3">
                        {group.tasks.map((task) => {
                          const project = getProjectByTask(task)
                          return (
                            <SortableTaskCard
                              key={task.id}
                              task={task}
                              project={project!}
                              onEditTask={onEditTask}
                            />
                          )
                        })}
                      </div>
                    </SortableContext>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      No tasks in this status
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </DndContext>
  )
}