"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { 
  LayoutGrid, 
  Calendar, 
  BarChart3, 
  Columns3,
  Plus
} from 'lucide-react'

export type ViewMode = 'kanban' | 'timeline' | 'overview' | 'task-group' | 'task-kanban'

interface ViewSwitcherProps {
  currentView: ViewMode
  onViewChange: (view: ViewMode) => void
  onAddProject?: () => void
}

export function ViewSwitcher({ currentView, onViewChange, onAddProject }: ViewSwitcherProps) {
  const views = [
    {
      id: 'kanban' as ViewMode,
      label: 'Projects',
      icon: LayoutGrid,
      description: 'Project cards with drag & drop'
    },
    {
      id: 'timeline' as ViewMode,
      label: 'Timeline',
      icon: Calendar,
      description: 'Calendar view of tasks'
    },
    {
      id: 'overview' as ViewMode,
      label: 'Overview',
      icon: BarChart3,
      description: 'Project statistics & health'
    },
    {
      id: 'task-group' as ViewMode,
      label: 'Task Groups',
      icon: Columns3,
      description: 'Tasks grouped by status'
    },
    {
      id: 'task-kanban' as ViewMode,
      label: 'Task Kanban',
      icon: Columns3,
      description: 'Kanban board for tasks'
    }
  ]

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {views.map((view) => {
              const Icon = view.icon
              const isActive = currentView === view.id
              
              return (
                <Button
                  key={view.id}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => onViewChange(view.id)}
                  className="flex items-center gap-2"
                  title={view.description}
                >
                  <Icon className="h-4 w-4" />
                  {view.label}
                </Button>
              )
            })}
          </div>
          
          {onAddProject && (
            <Button 
              onClick={onAddProject}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Project
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}