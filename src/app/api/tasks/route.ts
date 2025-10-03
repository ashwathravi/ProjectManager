import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { TaskPriority, TaskStatus } from '@/types/project'

export async function GET() {
  try {
    const tasks = await db.task.findMany({
      include: {
        project: true
      },
      orderBy: {
        order: 'asc'
      }
    })

    // Transform dates to ISO strings for JSON serialization
    const transformedTasks = tasks.map(task => ({
      ...task,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      project: {
        ...task.project,
        createdAt: task.project.createdAt.toISOString(),
        updatedAt: task.project.updatedAt.toISOString()
      }
    }))

    return NextResponse.json(transformedTasks)
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, priority, status, assignedTo, dueDate, order, projectId } = body

    if (!title || !projectId) {
      return NextResponse.json(
        { error: 'Title and project ID are required' },
        { status: 400 }
      )
    }

    // Check if project exists
    const project = await db.project.findUnique({
      where: { id: projectId }
    })

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      )
    }

    const task = await db.task.create({
      data: {
        title,
        description: description || null,
        priority: priority || TaskPriority.MEDIUM,
        status: status || TaskStatus.TODO,
        assignedTo: assignedTo || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        order: order || 0,
        projectId
      },
      include: {
        project: true
      }
    })

    // Transform dates to ISO strings for JSON serialization
    const transformedTask = {
      ...task,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      project: {
        ...task.project,
        createdAt: task.project.createdAt.toISOString(),
        updatedAt: task.project.updatedAt.toISOString()
      }
    }

    return NextResponse.json(transformedTask, { status: 201 })
  } catch (error) {
    console.error('Error creating task:', error)
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    )
  }
}