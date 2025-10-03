import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const projectId = formData.get('projectId') as string
    const description = formData.get('description') as string

    if (!file || !projectId) {
      return NextResponse.json(
        { error: 'File and project ID are required' },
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

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'uploads')
    await mkdir(uploadsDir, { recursive: true })

    // Generate unique filename
    const timestamp = Date.now()
    const fileExtension = file.name.split('.').pop()
    const filename = `${timestamp}-${Math.random().toString(36).substr(2, 9)}.${fileExtension}`
    const filePath = join(uploadsDir, filename)

    // Write file to disk
    await writeFile(filePath, buffer)

    // Save document info to database
    const document = await db.document.create({
      data: {
        filename,
        originalName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        filePath: `/uploads/${filename}`,
        description: description || null,
        projectId
      },
      include: {
        project: true
      }
    })

    // Transform dates to ISO strings for JSON serialization
    const transformedDocument = {
      ...document,
      createdAt: document.createdAt.toISOString(),
      project: {
        ...document.project,
        createdAt: document.project.createdAt.toISOString(),
        updatedAt: document.project.updatedAt.toISOString()
      }
    }

    return NextResponse.json(transformedDocument, { status: 201 })
  } catch (error) {
    console.error('Error uploading document:', error)
    return NextResponse.json(
      { error: 'Failed to upload document' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const documents = await db.document.findMany({
      include: {
        project: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transform dates to ISO strings for JSON serialization
    const transformedDocuments = documents.map(doc => ({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      project: {
        ...doc.project,
        createdAt: doc.project.createdAt.toISOString(),
        updatedAt: doc.project.updatedAt.toISOString()
      }
    }))

    return NextResponse.json(transformedDocuments)
  } catch (error) {
    console.error('Error fetching documents:', error)
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    )
  }
}