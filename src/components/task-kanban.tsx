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
import { GripVertical, Clock, User, Plus, Edit } from 'lucide-react'
import { Task, Project, TaskStatus } from '@/types/project'

interface SortableTaskCardProps {
  task: Task
  project: Project
  onTaskClick?: (taskId: string) => void
  onEditTask?: (taskId: string) => void
}

function SortableTaskCard({ task, project, onTaskClick, onEditTask }: SortableTaskCardProps) {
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
              {task.assignedTo && (
                <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded mt-1">
                  <User className="h-3 w-3" />
                  <span className="font-medium">{task.assignedTo}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </Badge>
            {onEditTask && (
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
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-xs text-gray-500">
          {task.estimatedHours && (
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{task.estimatedHours}h</span>
            </div>
          )}
          {task.dueDate && (
            <div className="flex items-center gap-1">
              <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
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
  onEditTask?: (taskId: string) => void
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
  onEditTask,
  onAddTask 
}: StatusColumnProps) {
  const getProjectByTask = (task: Task) => {
    return projects.find(p => p.id === task.projectId)
  }

  return (
    <Card className="h-fit">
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
              onEditTask={onEditTask}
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
  onEditTask?: (taskId: string) => void
  onAddTask?: () => void
}

export function TaskKanban({ 
  tasks, 
  projects, 
  onTaskMove, 
  onTaskClick,
  onEditTask,
  onAddTask 
}: TaskKanbanProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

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
        onTaskMove(activeId, overTask.status)
      }
    } else {
      // Check if we're dropping over a column
      const statusGroups = getStatusGroups()
      const targetColumn = statusGroups.find(g => g.status.toString() === overId)
      
      if (targetColumn && draggedTask.status !== targetColumn.status) {
        onTaskMove(activeId, targetColumn.status)
      }
    }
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
          <h2 className="text-xl font-semibold">Task Kanban Board</h2>
          <div className="text-sm text-gray-600">
            Drag tasks between columns to update status
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {statusGroups.map((group) => (
            <div key={group.status} data-status={group.status}>
              <SortableContext 
                items={group.tasks.map(t => t.id)} 
                strategy={verticalListSortingStrategy}
              >
                <StatusColumn
                  status={group.status}
                  title={group.title}
                  color={group.color}
                  tasks={group.tasks}
                  projects={projects}
                  onTaskMove={onTaskMove}
                  onTaskClick={onTaskClick}
                  onEditTask={onEditTask}
                  onAddTask={group.status === TaskStatus.TODO ? onAddTask : undefined}
                />
              </SortableContext>
            </div>
          ))}
        </div>
      </div>
    </DndContext>
  )
}