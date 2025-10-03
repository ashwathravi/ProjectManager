"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Calendar, Clock, Settings } from 'lucide-react'

interface WeeklyCapacity {
  weekStart: string // ISO date string
  capacity: number // hours
}

interface WeeklyCapacityManagerProps {
  onCapacityChange: (capacities: WeeklyCapacity[]) => void
}

export function WeeklyCapacityManager({ onCapacityChange }: WeeklyCapacityManagerProps) {
  const [open, setOpen] = useState(false)
  const [capacities, setCapacities] = useState<WeeklyCapacity[]>([])
  const [defaultCapacity, setDefaultCapacity] = useState(40)

  useEffect(() => {
    loadCapacities()
  }, [])

  const loadCapacities = () => {
    const saved = localStorage.getItem('weekly-capacities')
    if (saved) {
      setCapacities(JSON.parse(saved))
    } else {
      // Initialize with default capacity for next 12 weeks
      const initialCapacities: WeeklyCapacity[] = []
      const now = new Date()
      
      for (let i = 0; i < 12; i++) {
        const weekStart = new Date(now)
        weekStart.setDate(now.getDate() + (i * 7))
        weekStart.setHours(0, 0, 0, 0)
        
        // Set to Monday of the week
        const dayOfWeek = weekStart.getDay()
        const diff = weekStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)
        weekStart.setDate(diff)
        
        initialCapacities.push({
          weekStart: weekStart.toISOString().split('T')[0],
          capacity: 40
        })
      }
      
      setCapacities(initialCapacities)
    }
  }

  const saveCapacities = () => {
    localStorage.setItem('weekly-capacities', JSON.stringify(capacities))
    onCapacityChange(capacities)
  }

  const updateCapacity = (weekStart: string, newCapacity: number) => {
    setCapacities(prev => 
      prev.map(cap => 
        cap.weekStart === weekStart 
          ? { ...cap, capacity: newCapacity }
          : cap
      )
    )
  }

  const applyToAll = () => {
    setCapacities(prev => 
      prev.map(cap => ({
        ...cap,
        capacity: defaultCapacity
      }))
    )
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Clock className="h-4 w-4" />
          Capacity
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Weekly Capacity Management
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <Label htmlFor="default-capacity">Default Weekly Capacity (hours)</Label>
              <Input
                id="default-capacity"
                type="number"
                min="0"
                max="168"
                value={defaultCapacity}
                onChange={(e) => setDefaultCapacity(parseInt(e.target.value) || 40)}
                className="mt-1 w-32"
              />
            </div>
            <Button onClick={applyToAll} variant="outline">
              Apply to All
            </Button>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Weekly Capacity
            </h3>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {capacities.map((capacity, index) => (
                <Card key={capacity.weekStart} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        Week {index + 1}
                      </p>
                      <p className="text-xs text-gray-500">
                        {getWeekRange(capacity.weekStart)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max="168"
                        value={capacity.capacity}
                        onChange={(e) => updateCapacity(
                          capacity.weekStart, 
                          parseInt(e.target.value) || 40
                        )}
                        className="w-20 h-8"
                      />
                      <span className="text-sm text-gray-500">hrs</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="text-sm text-gray-600">
            <p>Set your weekly working capacity in hours. Default is 40 hours per week.</p>
            <p className="mt-1">Adjust for holidays, vacations, or reduced work weeks.</p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              saveCapacities()
              setOpen(false)
            }}>
              Save Capacities
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}