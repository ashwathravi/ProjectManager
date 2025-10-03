"use client"

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { Project, Task, ProjectStatus, TaskStatus } from '@/types/project'

interface ProjectOverviewProps {
  projects: Project[]
  tasks: Task[]
}

export function ProjectOverview({ projects, tasks }: ProjectOverviewProps) {
  const stats = useMemo(() => {
    // Project statistics
    const totalProjects = projects.length
    const activeProjects = projects.filter(p => p.status === ProjectStatus.ACTIVE).length
    const completedProjects = projects.filter(p => p.status === ProjectStatus.COMPLETED).length
    const totalAllocation = projects.reduce((sum, p) => sum + p.timeAllocation, 0)

    // Task statistics
    const totalTasks = tasks.length
    const completedTasks = tasks.filter(t => t.status === TaskStatus.COMPLETED).length
    const inProgressTasks = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length
    const blockedTasks = tasks.filter(t => t.status === TaskStatus.BLOCKED).length

    // Priority distribution
    const priorityDistribution = {
      URGENT: tasks.filter(t => t.priority === 'URGENT').length,
      HIGH: tasks.filter(t => t.priority === 'HIGH').length,
      MEDIUM: tasks.filter(t => t.priority === 'MEDIUM').length,
      LOW: tasks.filter(t => t.priority === 'LOW').length
    }

    // Status distribution
    const statusDistribution = {
      TODO: tasks.filter(t => t.status === TaskStatus.TODO).length,
      'IN_PROGRESS': tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
      REVIEW: tasks.filter(t => t.status === TaskStatus.REVIEW).length,
      COMPLETED: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
      BLOCKED: tasks.filter(t => t.status === TaskStatus.BLOCKED).length
    }

    // Project progress
    const projectProgress = projects.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id)
      const completedProjectTasks = projectTasks.filter(t => t.status === TaskStatus.COMPLETED).length
      const progress = projectTasks.length > 0 ? (completedProjectTasks / projectTasks.length) * 100 : 0
      
      return {
        name: project.title,
        progress: Math.round(progress),
        tasks: projectTasks.length,
        completed: completedProjectTasks,
        allocation: project.timeAllocation
      }
    })

    // Total estimated hours
    const totalEstimatedHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0)

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      totalAllocation,
      totalTasks,
      completedTasks,
      inProgressTasks,
      blockedTasks,
      priorityDistribution,
      statusDistribution,
      projectProgress,
      totalEstimatedHours
    }
  }, [projects, tasks])

  const priorityColors = ['#ef4444', '#f97316', '#eab308', '#22c55e']
  const statusColors = ['#6b7280', '#3b82f6', '#a855f7', '#22c55e', '#ef4444']

  const priorityData = Object.entries(stats.priorityDistribution).map(([name, value]) => ({
    name,
    value
  }))

  const statusData = Object.entries(stats.statusDistribution).map(([name, value]) => ({
    name: name.replace('_', ' '),
    value
  }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Project Overview</h2>
        <p className="text-gray-600">Quick glance at health & focus areas</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Projects</p>
                <p className="text-2xl font-bold">{stats.totalProjects}</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-medium">{stats.activeProjects}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">{stats.activeProjects} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                <p className="text-2xl font-bold">{stats.totalTasks}</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-medium">{stats.completedTasks}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">{stats.completedTasks} completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Time Allocation</p>
                <p className="text-2xl font-bold">{stats.totalAllocation}%</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 font-medium">⚡</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Keep allocations ≤ 100%</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Estimated Hours</p>
                <p className="text-2xl font-bold">{stats.totalEstimatedHours}h</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-medium">⏱️</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Total effort</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Task Priority Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={priorityColors[index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Task Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={statusColors[index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Project Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Project Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.projectProgress.map((project, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{project.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {project.tasks} tasks
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {project.allocation}%
                    </Badge>
                  </div>
                  <span className="text-sm font-medium">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{project.completed} completed</span>
                  <span>{project.tasks - project.completed} remaining</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Blocked Tasks Alert */}
      {stats.blockedTasks > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 bg-red-500 rounded-full"></div>
              <span className="font-medium text-red-800">Attention Required</span>
            </div>
            <p className="text-sm text-red-700 mt-1">
              You have {stats.blockedTasks} blocked task(s) that need attention.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}