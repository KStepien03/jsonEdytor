import { Request, Response, NextFunction } from 'express'

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('Error:', error)

  // PostgreSQL specific errors
  if ((error as any).code) {
    const pgError = error as any
    
    switch (pgError.code) {
      case '23505': // Unique violation
        return res.status(409).json({
          error: 'Duplicate entry',
          message: 'A record with this value already exists'
        })
      case '23503': // Foreign key violation
        return res.status(400).json({
          error: 'Reference error',
          message: 'Referenced record does not exist'
        })
      case '22P02': // Invalid text representation
        return res.status(400).json({
          error: 'Invalid format',
          message: 'Invalid UUID format'
        })
      case 'ECONNREFUSED':
        return res.status(503).json({
          error: 'Database unavailable',
          message: 'Could not connect to the database'
        })
    }
  }

  // Default error response
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'An unexpected error occurred'
  })
}
