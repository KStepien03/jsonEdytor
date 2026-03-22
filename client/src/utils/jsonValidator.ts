import { ValidationError } from '../store/editorStore'

class JsonValidator {
  validate(data: any, path: string = ''): ValidationError[] {
    const errors: ValidationError[] = []
    
    this.checkForIssues(data, path, errors)
    
    return errors
  }

  private checkForIssues(data: any, path: string, errors: ValidationError[]): void {
    if (data === null) {
      return
    }

    if (Array.isArray(data)) {
      // Check for empty arrays (warning)
      if (data.length === 0) {
        errors.push({
          path: path || 'root',
          message: 'Empty array detected',
          type: 'warning'
        })
      }

      // Check array items
      data.forEach((item, index) => {
        const itemPath = path ? `${path}[${index}]` : `[${index}]`
        this.checkForIssues(item, itemPath, errors)
      })

      // Check for inconsistent array types
      if (data.length > 1) {
        const types = new Set(data.map(item => this.getType(item)))
        if (types.size > 1) {
          errors.push({
            path: path || 'root',
            message: `Mixed types in array: ${Array.from(types).join(', ')}`,
            type: 'warning'
          })
        }
      }

    } else if (typeof data === 'object') {
      const keys = Object.keys(data)

      // Check for empty objects (warning)
      if (keys.length === 0) {
        errors.push({
          path: path || 'root',
          message: 'Empty object detected',
          type: 'warning'
        })
      }

      // Check for duplicate keys (shouldn't happen in parsed JSON but check anyway)
      keys.forEach(key => {
        const keyPath = path ? `${path}.${key}` : key
        const value = data[key]

        // Check for empty strings
        if (value === '') {
          errors.push({
            path: keyPath,
            message: 'Empty string value',
            type: 'warning'
          })
        }

        // Check for undefined (shouldn't be in JSON)
        if (value === undefined) {
          errors.push({
            path: keyPath,
            message: 'Undefined value detected',
            type: 'error'
          })
        }

        // Recursively check nested objects/arrays
        this.checkForIssues(value, keyPath, errors)
      })

      // Check for keys with special characters
      keys.forEach(key => {
        if (/[^\w\-]/.test(key) && !key.startsWith('$') && !key.startsWith('@')) {
          const keyPath = path ? `${path}.${key}` : key
          errors.push({
            path: keyPath,
            message: 'Key contains special characters',
            type: 'warning'
          })
        }
      })
    } else if (typeof data === 'string') {
      // Check for very long strings
      if (data.length > 10000) {
        errors.push({
          path: path || 'root',
          message: 'Very long string value (>10000 chars)',
          type: 'warning'
        })
      }

      // Check for potential URLs that might need validation
      if (data.match(/^https?:\/\//)) {
        try {
          new URL(data)
        } catch {
          errors.push({
            path: path || 'root',
            message: 'Invalid URL format',
            type: 'warning'
          })
        }
      }

      // Check for potential email addresses
      if (data.includes('@') && data.includes('.')) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(data)) {
          errors.push({
            path: path || 'root',
            message: 'Potentially invalid email format',
            type: 'warning'
          })
        }
      }
    } else if (typeof data === 'number') {
      // Check for special number values
      if (!Number.isFinite(data)) {
        errors.push({
          path: path || 'root',
          message: 'Infinite or NaN value detected',
          type: 'error'
        })
      }

      // Check for very large numbers
      if (Math.abs(data) > Number.MAX_SAFE_INTEGER) {
        errors.push({
          path: path || 'root',
          message: 'Number exceeds safe integer range',
          type: 'warning'
        })
      }
    }
  }

  private getType(value: any): string {
    if (value === null) return 'null'
    if (Array.isArray(value)) return 'array'
    return typeof value
  }
}

export default new JsonValidator()
