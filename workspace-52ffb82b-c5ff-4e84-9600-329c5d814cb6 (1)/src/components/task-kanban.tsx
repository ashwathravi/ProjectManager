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
import { GripVertical, Clock, User, Plus } from 'lucide-react'
import { Task, Project, TaskStatus } from '@/types/project'

interface SortableTaskCardProps {
  task: Task
  project: Project
  onTaskClick?: (taskId: string) => void
}

function SortableTaskCard({ task, project, onTaskClick }: SortableTaskCardProps) {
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
    <Card 
      ref={setNodeRef} 
      style={style}
      className={`h-fit cursor-pointer ${isDragging ? 'opacity-50 shadow-lg' : ''}`}
      onClick={() => onTaskClick?.(task.id)}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-start gap-2 flex-1">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
            >
              <GripVertical className="h-3 w-3 text-gray-400" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-sm">{task.title}</h4>
              <p className="text-xs text-gray-600">{project.title}</p>
            </div>
          </div>
          <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2 text-xs text-gray-500">
          {task.assignedTo && (
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{task.assignedTo}</span>
            </div>
          )}
          {task.estimatedHours && (
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{task.estimatedHours}h</span>
            </div>
          )}
        </div>

        {task.description && (
          <p className="text-xs text-gray-600 mt-2 line-clamp-2">
            {task.description}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

interface StatusColumnProps {
  status: TaskStatus
  title: string
  color: string
  tasks: Task[]
  projects: Project[]
  onTaskMove: (taskId: string, newStatus: TaskStatus) => void
  onTaskClick?: (taskId: string) => void
  onAddTask?: () => void
}

function StatusColumn({ 
  status, 
  title, 
  color, 
  tasks, 
  projects, 
  onTaskMove, 
  onTaskClick,
  onAddTask 
}: StatusColumnProps) {
  const [isOver, setIsOver] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsOver(true)
  }

  const handleDragLeave = () => {
    setIsOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsOver(false)
    const taskId = e.dataTransfer.getData('taskId')
    onTaskMove(taskId, status)
  }

  const getProjectByTask = (task: Task) => {
    return projects.find(p => p.id === task.projectId)
  }

  return (
    <Card 
      className={`h-fit ${isOver ? 'ring-2 ring-blue-500' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className={`text-lg ${color}`}>{title}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{tasks.length}</Badge>
            {onAddTask && (
              <Button 
                size="sm" 
                variant="ghost"
                onClick={onAddTask}
                className="h-6 w-6 p-0"
              >
                <Plus className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-2 min-h-[200px]">
        {tasks.map((task) => {
          const project = getProjectByTask(task)
          return (
            <SortableTaskCard
              key={task.id}
              task={task}
              project={project!}
              onTaskClick={onTaskClick}
            />
          )
        })}
        
        {tasks.length === 0 && (
          <div className="text-center text-gray-400 py-8 text-sm">
            No tasks
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface TaskKanbanProps {
  tasks: Task[]
  projects: Project[]
  onTaskMove: (taskId: string, newStatus: TaskStatus) => void
  onTaskClick?: (taskId: string) => void
  onAddTask?: () => void
}

export function TaskKanban({ 
  tasks, 
  projects, 
  onTaskMove, 
  onTaskClick,
  onAddTask 
}: TaskKanbanProps) {
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task)
    e.dataTransfer.setData('taskId', task.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const getStatusGroups = () => {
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
        color: 'text-gray-800',
        tasks: groups[TaskStatus.TODO]
      },
      {
        status: TaskStatus.IN_PROGRESS,
        title: 'In Progress',
        color: 'text-blue-800',
        tasks: groups[TaskStatus.IN_PROGRESS]
      },
      {
        status: TaskStatus.REVIEW,
        title: 'Review',
        color: 'text-purple-800',
        tasks: groups[TaskStatus.REVIEW]
      },
      {
        status: TaskStatus.COMPLETED,
        title: 'Completed',
        color: 'text-green-800',
        tasks: groups[TaskStatus.COMPLETED]
      },
      {
        status: TaskStatus.BLOCKED,
        title: 'Blocked',
        color: 'text-red-800',
        tasks: groups[TaskStatus.BLOCKED]
      }
    ]
  }

  const statusGroups = getStatusGroups()

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Task Kanban Board</h2>
        <div className="text-sm text-gray-600">
          Drag tasks between columns to update status
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statusGroups.map((group) => (
          <StatusColumn
            key={group.status}
            status={group.status}
            title={group.title}
            color={group.color}
            tasks={group.tasks}
            projects={projects}
            onTaskMove={onTaskMove}
            onTaskClick={onTaskClick}
            onAddTask={group.status === TaskStatus.TODO ? onAddTask : undefined}
          />
        ))}
      </div>
    </div>
  )
}