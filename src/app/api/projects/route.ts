import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProjectStatus } from '@/types/project'

export async function GET() {
  try {
    const projects = await db.project.findMany({
      include: {
        tasks: {
          orderBy: {
            order: 'asc'
          }
        },
        documents: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transform dates to ISO strings for JSON serialization
    const transformedProjects = projects.map(project => ({
      ...project,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
      tasks: project.tasks.map(task => ({
        ...task,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
        dueDate: task.dueDate ? task.dueDate.toISOString() : null
      })),
      documents: project.documents.map(doc => ({
        ...doc,
        createdAt: doc.createdAt.toISOString()
      }))
    }))

    return NextResponse.json(transformedProjects)
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, quarter, timeAllocation, color, status } = body

    if (!title || !quarter) {
      return NextResponse.json(
        { error: 'Title and quarter are required' },
        { status: 400 }
      )
    }

    const project = await db.project.create({
      data: {
        title,
        description: description || null,
        quarter,
        timeAllocation: timeAllocation || 0,
        color: color || null,
        status: status || ProjectStatus.PLANNING
      },
      include: {
        tasks: true,
        documents: true
      }
    })

    // Transform dates to ISO strings for JSON serialization
    const transformedProject = {
      ...project,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
      tasks: project.tasks.map(task => ({
        ...task,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
        dueDate: task.dueDate ? task.dueDate.toISOString() : null
      })),
      documents: project.documents.map(doc => ({
        ...doc,
        createdAt: doc.createdAt.toISOString()
      }))
    }

    return NextResponse.json(transformedProject, { status: 201 })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}