import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import ZAI from 'z-ai-web-dev-sdk'
import { TaskPriority, TaskStatus } from '@/types/project'

export async function POST(request: NextRequest) {
  try {
    const { projectId } = await request.json()

    if (!projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      )
    }

    // Check if project exists and get its documents
    const project = await db.project.findUnique({
      where: { id: projectId },
      include: {
        documents: true
      }
    })

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      )
    }

    if (project.documents.length === 0) {
      return NextResponse.json(
        { error: 'No documents found for this project' },
        { status: 400 }
      )
    }

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    // Prepare document content for analysis
    const documentContext = project.documents.map(doc => 
      `Document: ${doc.originalName}\nDescription: ${doc.description || 'No description'}`
    ).join('\n\n')

    // Create prompt for AI
    const prompt = `Based on the following project information and documents, suggest 5-8 key tasks that should be completed for this project. 

Project: ${project.title}
Description: ${project.description || 'No description'}
Quarter: ${project.quarter}
Time Allocation: ${project.timeAllocation}%

Documents:
${documentContext}

Please suggest tasks in the following format:
1. Task title (brief and clear)
   - Description: Detailed description of what needs to be done
   - Priority: (LOW/MEDIUM/HIGH/URGENT)
   - Estimated complexity/effort

Please make the tasks specific, actionable, and relevant to the project context. Focus on the most important tasks that would help move this project forward.`

    // Get AI suggestions
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert project manager who helps break down projects into actionable tasks. Based on project documents and context, suggest specific, prioritized tasks that need to be completed.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })

    const suggestions = completion.choices[0]?.message?.content

    if (!suggestions) {
      return NextResponse.json(
        { error: 'Failed to generate task suggestions' },
        { status: 500 }
      )
    }

    // Parse the AI response and create suggested tasks
    const suggestedTasks = parseAIResponse(suggestions, projectId)

    return NextResponse.json({
      suggestions,
      tasks: suggestedTasks
    })

  } catch (error) {
    console.error('Error generating task suggestions:', error)
    return NextResponse.json(
      { error: 'Failed to generate task suggestions' },
      { status: 500 }
    )
  }
}

function parseAIResponse(response: string, projectId: string) {
  const tasks = []
  const lines = response.split('\n')
  let currentTask: any = {}
  let taskNumber = 1

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    
    // Match task number pattern (e.g., "1. Task title")
    const taskMatch = line.match(/^(\d+)\.\s*(.+)$/)
    if (taskMatch) {
      // Save previous task if it exists
      if (currentTask.title) {
        tasks.push({
          ...currentTask,
          projectId,
          priority: currentTask.priority || TaskPriority.MEDIUM,
          status: TaskStatus.TODO,
          order: taskNumber - 1
        })
        taskNumber++
      }
      
      // Start new task
      currentTask = {
        title: taskMatch[2],
        description: '',
        priority: TaskPriority.MEDIUM
      }
    }
    
    // Match description
    else if (line.toLowerCase().includes('description:')) {
      currentTask.description = line.replace(/^description:\s*/i, '').trim()
    }
    
    // Match priority
    else if (line.toLowerCase().includes('priority:')) {
      const priorityStr = line.replace(/^priority:\s*/i, '').trim().toUpperCase()
      if (Object.values(TaskPriority).includes(priorityStr as TaskPriority)) {
        currentTask.priority = priorityStr as TaskPriority
      }
    }
  }

  // Add the last task
  if (currentTask.title) {
    tasks.push({
      ...currentTask,
      projectId,
      priority: currentTask.priority || TaskPriority.MEDIUM,
      status: TaskStatus.TODO,
      order: taskNumber - 1
    })
  }

  return tasks
}