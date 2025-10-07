import { render, screen, waitFor, act } from '@testing-library/react'
import { renderHook } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { AuthProvider, useAuth } from '../AuthContext'
import * as Api from '../../api/Api'

// Mock the API module
jest.mock('../../api/Api')

describe('AuthContext', () => {
  const mockPush = jest.fn()
  const mockRouter = {
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    Object.defineProperty(window, 'location', {
      value: { pathname: '/dashboard' },
      writable: true,
    })
  })

  describe('AuthProvider', () => {
    it('should render children', () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('test-token')
      
      render(
        <AuthProvider>
          <div>Test Child</div>
        </AuthProvider>
      )
      
      expect(screen.getByText('Test Child')).toBeInTheDocument()
    })

    it('should initialize with authenticated state when token exists', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('test-token')
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      expect(result.current.isAuthenticated).toBe(true)
    })

    it('should initialize with unauthenticated state when no token', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      expect(result.current.isAuthenticated).toBe(false)
    })

    it('should redirect to login when no token and not on login page', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
      Object.defineProperty(window, 'location', {
        value: { pathname: '/dashboard' },
        writable: true,
      })
      
      renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/')
      })
    })

    it('should not redirect when on login page', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
      Object.defineProperty(window, 'location', {
        value: { pathname: '/' },
        writable: true,
      })
      
      renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(mockPush).not.toHaveBeenCalled()
      })
    })

    it('should not redirect when on signup page', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
      Object.defineProperty(window, 'location', {
        value: { pathname: '/signup' },
        writable: true,
      })
      
      renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(mockPush).not.toHaveBeenCalled()
      })
    })
  })

  describe('checkAuth', () => {
    it('should return true when valid token exists', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('valid-token')
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      const isAuth = result.current.checkAuth()
      
      expect(isAuth).toBe(true)
      expect(result.current.isAuthenticated).toBe(true)
    })

    it('should return false when token is null', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      const isAuth = result.current.checkAuth()
      
      expect(isAuth).toBe(false)
      expect(result.current.isAuthenticated).toBe(false)
    })

    it('should handle errors gracefully', async () => {
      ;(localStorage.getItem as jest.Mock).mockImplementation(() => {
        throw new Error('localStorage error')
      })
      
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      expect(result.current.isAuthenticated).toBe(false)
      expect(consoleSpy).toHaveBeenCalled()
      
      consoleSpy.mockRestore()
    })
  })

  describe('logout', () => {
    it('should clear authentication and redirect to login', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('test-token')
      ;(Api.logOut as jest.Mock).mockResolvedValue(undefined)
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      act(() => {
        result.current.logout()
      })
      
      expect(Api.logOut).toHaveBeenCalled()
      expect(result.current.isAuthenticated).toBe(false)
      expect(mockPush).toHaveBeenCalledWith('/')
    })

    it('should handle logout errors', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('test-token')
      ;(Api.logOut as jest.Mock).mockImplementation(() => {
        throw new Error('Logout error')
      })
      
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      act(() => {
        result.current.logout()
      })
      
      expect(consoleSpy).toHaveBeenCalled()
      
      consoleSpy.mockRestore()
    })
  })

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      
      expect(() => {
        renderHook(() => useAuth())
      }).toThrow('useAuth must be used within an AuthProvider')
      
      consoleSpy.mockRestore()
    })

    it('should return context when used within AuthProvider', async () => {
      ;(localStorage.getItem as jest.Mock).mockReturnValue('test-token')
      
      const { result } = renderHook(() => useAuth(), {
        wrapper: AuthProvider,
      })
      
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })
      
      expect(result.current).toHaveProperty('isAuthenticated')
      expect(result.current).toHaveProperty('isLoading')
      expect(result.current).toHaveProperty('logout')
      expect(result.current).toHaveProperty('checkAuth')
    })
  })
})

