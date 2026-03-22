import { Router, Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { query, queryOne } from '../db/connection.js'

export const schemasRouter = Router()

// Validation schemas
const createSchemaSchema = z.object({
  name: z.string().min(1).max(255),
  schema: z.record(z.any()),
  description: z.string().optional()
})

const updateSchemaSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  schema: z.record(z.any()).optional(),
  description: z.string().optional()
})

// GET all schemas
schemasRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schemas = await query(`
      SELECT id, name, schema, description, created_at, updated_at 
      FROM schemas 
      ORDER BY name ASC
    `)
    res.json(schemas)
  } catch (error) {
    next(error)
  }
})

// GET single schema
schemasRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const schema = await queryOne(`
      SELECT id, name, schema, description, created_at, updated_at 
      FROM schemas 
      WHERE id = $1
    `, [id])
    
    if (!schema) {
      return res.status(404).json({ error: 'Schema not found' })
    }
    
    res.json(schema)
  } catch (error) {
    next(error)
  }
})

// POST create schema
schemasRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createSchemaSchema.parse(req.body)
    
    const result = await queryOne(`
      INSERT INTO schemas (name, schema, description)
      VALUES ($1, $2, $3)
      RETURNING id, name, schema, description, created_at, updated_at
    `, [data.name, JSON.stringify(data.schema), data.description || null])
    
    res.status(201).json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors })
    }
    next(error)
  }
})

// PUT update schema
schemasRouter.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const data = updateSchemaSchema.parse(req.body)
    
    // Build update query dynamically
    const updates: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`)
      values.push(data.name)
    }
    if (data.schema !== undefined) {
      updates.push(`schema = $${paramIndex++}`)
      values.push(JSON.stringify(data.schema))
    }
    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`)
      values.push(data.description)
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' })
    }
    
    values.push(id)
    
    const result = await queryOne(`
      UPDATE schemas 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, name, schema, description, created_at, updated_at
    `, values)
    
    if (!result) {
      return res.status(404).json({ error: 'Schema not found' })
    }
    
    res.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors })
    }
    next(error)
  }
})

// DELETE schema
schemasRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    
    const result = await queryOne(`
      DELETE FROM schemas 
      WHERE id = $1 
      RETURNING id
    `, [id])
    
    if (!result) {
      return res.status(404).json({ error: 'Schema not found' })
    }
    
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})
