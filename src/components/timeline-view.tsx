"use client"

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar, Clock, User, AlertTriangle, Edit } from 'lucide-react'
import { Task, Project, TaskStatus } from '@/types/project'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns'

interface TimelineViewProps {
  tasks: Task[]
  projects: Project[]
  onEditTask: (taskId: string) => void
}

interface TimelineTask {
  task: Task
  project: Project
  startDate: Date
  endDate: Date
}

export function TimelineView({ tasks, projects, onEditTask }: TimelineViewProps) {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month')
  const [currentDate, setCurrentDate] = useState(new Date())

  const timelineTasks = useMemo(() => {
    return tasks
      .filter(task => task.dueDate)
      .map(task => {
        const project = projects.find(p => p.id === task.projectId)
        const dueDate = new Date(task.dueDate!)
        const startDate = new Date(dueDate)
        startDate.setDate(startDate.getDate() - 7) // Assume 1 week duration if not specified
        
        return {
          task,
          project: project!,
          startDate,
          endDate: dueDate
        }
      })
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
  }, [tasks, projects])

  const getPriorityColor = (priority: string) => {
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

  const getDaysInView = () => {
    if (viewMode === 'month') {
      const monthStart = startOfMonth(currentDate)
      const monthEnd = endOfMonth(currentDate)
      return eachDayOfInterval({ start: monthStart, end: monthEnd })
    } else {
      const weekStart = new Date(currentDate)
      weekStart.setDate(weekStart.getDate() - weekStart.getDay())
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekEnd.getDate() + 6)
      return eachDayOfInterval({ start: weekStart, end: weekEnd })
    }
  }

  const getTasksForDay = (day: Date) => {
    return timelineTasks.filter(timelineTask => 
      isSameDay(day, timelineTask.endDate) ||
      (day >= timelineTask.startDate && day <= timelineTask.endDate)
    )
  }

  const days = getDaysInView()

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Timeline View</h2>
          <p className="text-sm text-gray-600">
            {timelineTasks.length} tasks scheduled
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={viewMode} onValueChange={(value: 'month' | 'week') => setViewMode(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Month View</SelectItem>
              <SelectItem value="week">Week View</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              const newDate = new Date(currentDate)
              if (viewMode === 'month') {
                newDate.setMonth(newDate.getMonth() - 1)
              } else {
                newDate.setDate(newDate.getDate() - 7)
              }
              setCurrentDate(newDate)
            }}
          >
            Previous
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              const newDate = new Date(currentDate)
              if (viewMode === 'month') {
                newDate.setMonth(newDate.getMonth() + 1)
              } else {
                newDate.setDate(newDate.getDate() + 7)
              }
              setCurrentDate(newDate)
            }}
          >
            Next
          </Button>
        </div>
      </div>

      {timelineTasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertTriangle className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Tasks in Timeline</h3>
            <p className="text-gray-600 text-center">
              Add due dates to your tasks to see them in the timeline view.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-2 text-center text-sm font-medium text-gray-700 bg-gray-50 rounded">
                {day}
              </div>
            ))}
            
            {days.map(day => {
              const dayTasks = getTasksForDay(day)
              const isCurrentMonth = isSameMonth(day, currentDate)
              const isToday = isSameDay(day, new Date())
              
              return (
                <div 
                  key={day.toString()}
                  className={`min-h-24 p-2 border rounded-lg ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                  } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {format(day, 'd')}
                  </div>
                  
                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map((timelineTask, index) => (
                      <div
                        key={timelineTask.task.id}
                        className={`p-1 rounded text-xs cursor-pointer hover:shadow-sm transition-shadow ${
                          getStatusColor(timelineTask.task.status)
                        }`}
                        title={`${timelineTask.task.title} - ${timelineTask.project.title}`}
                      >
                        <div className="font-medium truncate">
                          {timelineTask.task.title}
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${getPriorityColor(timelineTask.task.priority)}`}
                          >
                            {timelineTask.task.priority}
                          </Badge>
                          {timelineTask.task.estimatedHours && (
                            <span className="text-xs">
                              {timelineTask.task.estimatedHours}h
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {dayTasks.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Task List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">All Scheduled Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {timelineTasks.map((timelineTask) => (
                  <div key={timelineTask.task.id} className="p-3 border rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{timelineTask.task.title}</h4>
                        <p className="text-xs text-gray-600">{timelineTask.project.title}</p>
                        {timelineTask.task.assignedTo && (
                          <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded mt-1">
                            <User className="h-3 w-3" />
                            <span className="font-medium">{timelineTask.task.assignedTo}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${getPriorityColor(timelineTask.task.priority)}`}>
                          {timelineTask.task.priority}
                        </Badge>
                        <Badge variant="outline" className={getStatusColor(timelineTask.task.status)}>
                          {timelineTask.task.status}
                        </Badge>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => onEditTask(timelineTask.task.id)}
                          className="h-6 w-6 p-0 hover:bg-gray-100"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>
                          Due: {format(timelineTask.task.dueDate!, 'MMM d, yyyy')}
                        </span>
                      </div>
                      {timelineTask.task.estimatedHours && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{timelineTask.task.estimatedHours}h</span>
                        </div>
                      )}
                    </div>

                    {timelineTask.task.description && (
                      <p className="text-xs text-gray-600 mt-2">
                        {timelineTask.task.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}