export interface Project {
  id: string
  title: string
  description?: string
  quarter: string
  timeAllocation: number
  color?: string
  status: ProjectStatus
  displayOrder: number
  createdAt: Date
  updatedAt: Date
  tasks?: Task[]
  documents?: Document[]
}

export interface Task {
  id: string
  title: string
  description?: string
  priority: TaskPriority
  status: TaskStatus
  assignedTo?: string
  dueDate?: Date
  order: number
  estimatedHours?: number
  createdAt: Date
  updatedAt: Date
  projectId: string
  project?: Project
}

export interface Document {
  id: string
  filename: string
  originalName: string
  fileSize: number
  mimeType: string
  filePath: string
  description?: string
  createdAt: Date
  projectId: string
  project?: Project
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  COMPLETED = 'COMPLETED',
  BLOCKED = 'BLOCKED'
}

export interface CreateProjectInput {
  title: string
  description?: string
  quarter: string
  timeAllocation: number
  color?: string
  status?: ProjectStatus
}

export interface CreateTaskInput {
  title: string
  description?: string
  priority: TaskPriority
  status: TaskStatus
  assignedTo?: string
  dueDate?: Date
  order?: number
  projectId: string
}

export interface UpdateTaskInput {
  id: string
  title?: string
  description?: string
  priority?: TaskPriority
  status?: TaskStatus
  assignedTo?: string
  dueDate?: Date
  order?: number
}