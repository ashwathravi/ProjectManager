"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Calendar, Clock, AlertTriangle, Check } from 'lucide-react'
import { Task, Project } from '@/types/project'

interface WeeklyCapacity {
  weekStart: string
  capacity: number
}

interface ScheduledTask {
  task: Task
  project: Project
  scheduledWeek: string
  weekIndex: number
}

interface WeeklyScheduleProps {
  tasks: Task[]
  projects: Project[]
}

export function WeeklySchedule({ tasks, projects }: WeeklyScheduleProps) {
  const [open, setOpen] = useState(false)
  const [capacities, setCapacities] = useState<WeeklyCapacity[]>([])
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>([])

  useEffect(() => {
    loadCapacities()
  }, [])

  const loadCapacities = () => {
    const saved = localStorage.getItem('weekly-capacities')
    if (saved) {
      setCapacities(JSON.parse(saved))
    }
  }

  const generateSchedule = () => {
    const tasksWithEffort = tasks.filter(task => task.estimatedHours && task.estimatedHours > 0)
    
    if (tasksWithEffort.length === 0) {
      return
    }

    const scheduled: ScheduledTask[] = []
    let currentWeekIndex = 0

    // Sort tasks by priority and due date
    const sortedTasks = [...tasksWithEffort].sort((a, b) => {
      const priorityOrder = { 'URGENT': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 }
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority]
      if (priorityDiff !== 0) return priorityDiff
      
      // If same priority, sort by due date
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      }
      return 0
    })

    for (const task of sortedTasks) {
      const project = projects.find(p => p.id === task.projectId)
      if (!project) continue

      let scheduled = false
      let attempts = 0
      
      // Try to schedule the task in available weeks
      while (!scheduled && attempts < capacities.length && currentWeekIndex < capacities.length) {
        const weekCapacity = capacities[currentWeekIndex]
        const currentWeekTasks = scheduledTasks.filter(st => st.weekIndex === currentWeekIndex)
        const usedHours = currentWeekTasks.reduce((sum, st) => sum + (st.task.estimatedHours || 0), 0)
        const availableHours = weekCapacity.capacity - usedHours

        if (availableHours >= (task.estimatedHours || 0)) {
          scheduled.push({
            task,
            project,
            scheduledWeek: weekCapacity.weekStart,
            weekIndex: currentWeekIndex
          })
          scheduled = true
        } else {
          currentWeekIndex++
          attempts++
        }
      }

      // If we couldn't schedule it, put it in the last available week
      if (!scheduled && capacities.length > 0) {
        scheduled.push({
          task,
          project,
          scheduledWeek: capacities[capacities.length - 1].weekStart,
          weekIndex: capacities.length - 1
        })
      }
    }

    setScheduledTasks(scheduled)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getWeekRange = (dateString: string) => {
    const start = new Date(dateString)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    
    return `${formatDate(dateString)} - ${end.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })}`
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

  const getWeekSchedule = (weekIndex: number) => {
    return scheduledTasks.filter(st => st.weekIndex === weekIndex)
  }

  const getWeekUtilization = (weekIndex: number) => {
    const weekTasks = getWeekSchedule(weekIndex)
    const totalHours = weekTasks.reduce((sum, st) => sum + (st.task.estimatedHours || 0), 0)
    const capacity = capacities[weekIndex]?.capacity || 40
    return {
      used: totalHours,
      capacity,
      percentage: Math.round((totalHours / capacity) * 100)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Calendar className="h-4 w-4" />
          Schedule
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Weekly Task Schedule
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {tasks.filter(t => t.estimatedHours).length} tasks with estimated hours
            </div>
            <Button onClick={generateSchedule} size="sm">
              Generate Schedule
            </Button>
          </div>

          {scheduledTasks.length === 0 && (
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Schedule Generated</h3>
              <p className="text-gray-600 mb-4">
                Add estimated hours to your tasks and click "Generate Schedule" to see a weekly plan.
              </p>
            </div>
          )}

          {scheduledTasks.length > 0 && (
            <div className="space-y-4">
              {capacities.map((capacity, weekIndex) => {
                const weekTasks = getWeekSchedule(weekIndex)
                const utilization = getWeekUtilization(weekIndex)
                
                return (
                  <Card key={capacity.weekStart}>
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">Week {weekIndex + 1}</CardTitle>
                          <p className="text-sm text-gray-600">
                            {getWeekRange(capacity.weekStart)}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {utilization.used}h / {utilization.capacity}h
                          </div>
                          <div className="text-xs text-gray-500">
                            {utilization.percentage}% utilized
                          </div>
                        </div>
                      </div>
                      <Progress 
                        value={Math.min(utilization.percentage, 100)} 
                        className="h-2 mt-2"
                      />
                    </CardHeader>
                    
                    <CardContent>
                      {weekTasks.length > 0 ? (
                        <div className="space-y-2">
                          {weekTasks.map((scheduledTask, index) => (
                            <div key={index} className="p-3 bg-gray-50 rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm">{scheduledTask.task.title}</h4>
                                  <p className="text-xs text-gray-600">{scheduledTask.project.title}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge className={`text-xs ${getPriorityColor(scheduledTask.task.priority)}`}>
                                    {scheduledTask.task.priority}
                                  </Badge>
                                  <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <Clock className="h-3 w-3" />
                                    <span>{scheduledTask.task.estimatedHours}h</span>
                                  </div>
                                </div>
                              </div>
                              
                              {scheduledTask.task.assignedTo && (
                                <div className="text-xs text-gray-500">
                                  Assigned to: {scheduledTask.task.assignedTo}
                                </div>
                              )}
                              
                              {scheduledTask.task.dueDate && (
                                <div className="text-xs text-gray-500">
                                  Due: {new Date(scheduledTask.task.dueDate).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center text-gray-500 py-4">
                          No tasks scheduled for this week
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          <div className="text-sm text-gray-600">
            <p className="font-medium mb-1">How it works:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Tasks are scheduled by priority (Urgent → High → Medium → Low)</li>
              <li>Within the same priority, tasks are sorted by due date</li>
              <li>Tasks are placed in the first available week with sufficient capacity</li>
              <li>Week utilization shows hours used vs. available capacity</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}