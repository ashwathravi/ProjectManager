import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { displayOrder } = body

    if (typeof displayOrder !== 'number') {
      return NextResponse.json(
        { error: 'Display order must be a number' },
        { status: 400 }
      )
    }

    const project = await db.project.update({
      where: { id: params.id },
      data: { displayOrder }
    })

    return NextResponse.json({ success: true, project })
  } catch (error) {
    console.error('Error updating project order:', error)
    return NextResponse.json(
      { error: 'Failed to update project order' },
      { status: 500 }
    )
  }
}