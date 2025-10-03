"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Bot, Sparkles, Check, X } from 'lucide-react'
import { Task } from '@/types/project'

interface AITaskSuggestionsProps {
  projectId: string
  onTasksCreated: () => void
  documents?: any[]
}

export function AITaskSuggestions({ projectId, onTasksCreated, documents = [] }: AITaskSuggestionsProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<Task[]>([])
  const [rawSuggestions, setRawSuggestions] = useState('')
  const [error, setError] = useState('')

  const generateSuggestions = async () => {
    if (documents.length === 0) {
      setError('Please upload at least one document to generate AI task suggestions')
      return
    }

    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/ai/suggest-tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ projectId }),
      })

      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.tasks)
        setRawSuggestions(data.suggestions)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to generate suggestions')
      }
    } catch (error) {
      console.error('Error generating suggestions:', error)
      setError('Failed to generate suggestions. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const createSuggestedTasks = async () => {
    if (suggestions.length === 0) return

    setLoading(true)
    try {
      const createPromises = suggestions.map(task => 
        fetch('/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(task),
        })
      )

      await Promise.all(createPromises)
      onTasksCreated()
      setOpen(false)
      setSuggestions([])
      setRawSuggestions('')
    } catch (error) {
      console.error('Error creating tasks:', error)
      setError('Failed to create suggested tasks')
    } finally {
      setLoading(false)
    }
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Bot className="h-4 w-4" />
          <Sparkles className="h-4 w-4" />
          AI Task Suggestions
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Task Suggestions
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="text-sm text-gray-600">
            <p>AI will analyze your uploaded documents and suggest relevant tasks for this project.</p>
            <p className="mt-1">
              <strong>Documents available:</strong> {documents.length} file(s)
            </p>
          </div>

          {suggestions.length === 0 && (
            <Button 
              onClick={generateSuggestions}
              disabled={loading || documents.length === 0}
              className="w-full"
            >
              {loading ? 'Generating...' : 'Generate Task Suggestions'}
            </Button>
          )}

          {suggestions.length > 0 && (
            <>
              <div>
                <h3 className="font-medium mb-3">Suggested Tasks</h3>
                <div className="space-y-3">
                  {suggestions.map((task, index) => (
                    <Card key={index} className="p-3">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium text-sm">{task.title}</h4>
                          <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </Badge>
                        </div>
                        {task.description && (
                          <p className="text-xs text-gray-600">{task.description}</p>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {rawSuggestions && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-medium mb-2">AI Analysis</h3>
                    <div className="p-3 bg-gray-50 rounded text-sm whitespace-pre-wrap">
                      {rawSuggestions}
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSuggestions([])
                    setRawSuggestions('')
                  }}
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
                <Button 
                  onClick={createSuggestedTasks}
                  disabled={loading}
                >
                  <Check className="h-4 w-4 mr-2" />
                  {loading ? 'Creating...' : 'Create All Tasks'}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}