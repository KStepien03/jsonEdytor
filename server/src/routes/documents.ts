import { Router, Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { v4 as uuidv4 } from 'uuid'
import { query, queryOne } from '../db/connection.js'

export const documentsRouter = Router()

// Validation schemas
const createDocumentSchema = z.object({
  name: z.string().min(1).max(255),
  content: z.record(z.any()).default({}),
  schema: z.record(z.any()).optional()
})

const updateDocumentSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  content: z.record(z.any()).optional(),
  schema: z.record(z.any()).optional()
})

// GET all documents
documentsRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const documents = await query(`
      SELECT id, name, content, schema, created_at, updated_at 
      FROM documents 
      ORDER BY updated_at DESC
    `)
    res.json(documents)
  } catch (error) {
    next(error)
  }
})

// GET single document
documentsRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const document = await queryOne(`
      SELECT id, name, content, schema, created_at, updated_at 
      FROM documents 
      WHERE id = $1
    `, [id])
    
    if (!document) {
      return res.status(404).json({ error: 'Document not found' })
    }
    
    res.json(document)
  } catch (error) {
    next(error)
  }
})

// POST create document
documentsRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createDocumentSchema.parse(req.body)
    
    const result = await queryOne(`
      INSERT INTO documents (name, content, schema)
      VALUES ($1, $2, $3)
      RETURNING id, name, content, schema, created_at, updated_at
    `, [data.name, JSON.stringify(data.content), data.schema ? JSON.stringify(data.schema) : null])
    
    res.status(201).json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors })
    }
    next(error)
  }
})

// PUT update document
documentsRouter.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const data = updateDocumentSchema.parse(req.body)
    
    // Get current document for history
    const currentDoc = await queryOne(`SELECT content FROM documents WHERE id = $1`, [id])
    if (!currentDoc) {
      return res.status(404).json({ error: 'Document not found' })
    }
    
    // Save to history if content changed
    if (data.content) {
      await query(`
        INSERT INTO document_history (document_id, content)
        VALUES ($1, $2)
      `, [id, JSON.stringify(currentDoc.content)])
    }
    
    // Build update query dynamically
    const updates: string[] = []
    const values: any[] = []
    let paramIndex = 1
    
    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`)
      values.push(data.name)
    }
    if (data.content !== undefined) {
      updates.push(`content = $${paramIndex++}`)
      values.push(JSON.stringify(data.content))
    }
    if (data.schema !== undefined) {
      updates.push(`schema = $${paramIndex++}`)
      values.push(JSON.stringify(data.schema))
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' })
    }
    
    values.push(id)
    
    const result = await queryOne(`
      UPDATE documents 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, name, content, schema, created_at, updated_at
    `, values)
    
    res.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors })
    }
    next(error)
  }
})

// DELETE document
documentsRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    
    const result = await queryOne(`
      DELETE FROM documents 
      WHERE id = $1 
      RETURNING id
    `, [id])
    
    if (!result) {
      return res.status(404).json({ error: 'Document not found' })
    }
    
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

// GET document history
documentsRouter.get('/:id/history', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    
    const history = await query(`
      SELECT id, content, changed_at 
      FROM document_history 
      WHERE document_id = $1 
      ORDER BY changed_at DESC
      LIMIT 50
    `, [id])
    
    res.json(history)
  } catch (error) {
    next(error)
  }
})

// POST validate JSON
documentsRouter.post('/validate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { content, schema } = req.body
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required' })
    }
    
    // Basic JSON validation - just check if it's valid JSON
    try {
      if (typeof content === 'string') {
        JSON.parse(content)
      }
    } catch {
      return res.json({ 
        valid: false, 
        errors: [{ path: 'root', message: 'Invalid JSON syntax' }] 
      })
    }
    
    res.json({ valid: true, errors: [] })
  } catch (error) {
    next(error)
  }
})
