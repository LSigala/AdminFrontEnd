import { isAuthenticated, getToken, clearAuth } from '../auth'

describe('Auth Utility Functions', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks()
    localStorage.clear()
  })

  describe('isAuthenticated', () => {
    it('should return true when valid token exists in localStorage', () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('valid-token-123')
      
      const result = isAuthenticated()
      
      expect(result).toBe(true)
      expect(localStorage.getItem).toHaveBeenCalledWith('x-access-token')
    })

    it('should return false when token is null', () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
      
      const result = isAuthenticated()
      
      expect(result).toBe(false)
    })

    it('should return false when token is empty string', () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('')
      
      const result = isAuthenticated()
      
      expect(result).toBe(false)
    })

    it('should return false when token is whitespace only', () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('   ')
      
      const result = isAuthenticated()
      
      expect(result).toBe(false)
    })

    it('should return false when localStorage throws an error', () => {
      ;(localStorage.getItem as jest.Mock).mockImplementation(() => {
        throw new Error('localStorage error')
      })
      
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const result = isAuthenticated()
      
      expect(result).toBe(false)
      expect(consoleSpy).toHaveBeenCalledWith('Error checking authentication:', expect.any(Error))
      
      consoleSpy.mockRestore()
    })

    it('should return false in server-side environment (window undefined)', () => {
      // This test simulates SSR where window is undefined
      const originalWindow = global.window
      delete (global as unknown as { window: unknown }).window
      
      const result = isAuthenticated()
      
      expect(result).toBe(false)
      
      // Restore window
      ;(global as unknown as { window: typeof originalWindow }).window = originalWindow
    })
  })

  describe('getToken', () => {
    it('should return token when it exists in localStorage', () => {
      const mockToken = 'test-token-456'
      ;(localStorage.getItem as jest.Mock).mockReturnValue(mockToken)
      
      const result = getToken()
      
      expect(result).toBe(mockToken)
      expect(localStorage.getItem).toHaveBeenCalledWith('x-access-token')
    })

    it('should return null when token does not exist', () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
      
      const result = getToken()
      
      expect(result).toBe(null)
    })

    it('should return null when localStorage throws an error', () => {
      ;(localStorage.getItem as jest.Mock).mockImplementation(() => {
        throw new Error('localStorage error')
      })
      
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      const result = getToken()
      
      expect(result).toBe(null)
      expect(consoleSpy).toHaveBeenCalledWith('Error getting token:', expect.any(Error))
      
      consoleSpy.mockRestore()
    })

    it('should return null in server-side environment', () => {
      const originalWindow = global.window
      delete (global as unknown as { window: unknown }).window
      
      const result = getToken()
      
      expect(result).toBe(null)
      
      ;(global as unknown as { window: typeof originalWindow }).window = originalWindow
    })
  })

  describe('clearAuth', () => {
    it('should remove token from localStorage', () => {
      clearAuth()
      
      expect(localStorage.removeItem).toHaveBeenCalledWith('x-access-token')
    })

    it('should handle errors gracefully when localStorage fails', () => {
      ;(localStorage.removeItem as jest.Mock).mockImplementation(() => {
        throw new Error('localStorage error')
      })
      
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      
      // Should not throw
      expect(() => clearAuth()).not.toThrow()
      
      expect(consoleSpy).toHaveBeenCalledWith('Error clearing auth:', expect.any(Error))
      
      consoleSpy.mockRestore()
    })

    it('should handle server-side environment gracefully', () => {
      const originalWindow = global.window
      delete (global as unknown as { window: unknown }).window
      
      // Should not throw
      expect(() => clearAuth()).not.toThrow()
      
      ;(global as unknown as { window: typeof originalWindow }).window = originalWindow
    })
  })
})

