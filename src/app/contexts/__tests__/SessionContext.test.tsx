import { render, screen, act } from '@testing-library/react'
import { renderHook } from '@testing-library/react'
import { SessionProvider, useSession } from '../SessionContext'

describe('SessionContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('SessionProvider', () => {
    it('should render children', () => {
      render(
        <SessionProvider>
          <div>Test Child</div>
        </SessionProvider>
      )
      
      expect(screen.getByText('Test Child')).toBeInTheDocument()
    })

    it('should initialize with showSessionExpired as false', () => {
      const { result } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      expect(result.current.showSessionExpired).toBe(false)
    })

    it('should provide triggerSessionExpired function', () => {
      const { result } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      expect(result.current.triggerSessionExpired).toBeDefined()
      expect(typeof result.current.triggerSessionExpired).toBe('function')
    })

    it('should provide hideSessionExpired function', () => {
      const { result } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      expect(result.current.hideSessionExpired).toBeDefined()
      expect(typeof result.current.hideSessionExpired).toBe('function')
    })
  })

  describe('triggerSessionExpired', () => {
    it('should set showSessionExpired to true', () => {
      const { result } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      expect(result.current.showSessionExpired).toBe(false)
      
      act(() => {
        result.current.triggerSessionExpired()
      })
      
      expect(result.current.showSessionExpired).toBe(true)
    })

    it('should trigger multiple times', () => {
      const { result } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      act(() => {
        result.current.triggerSessionExpired()
      })
      expect(result.current.showSessionExpired).toBe(true)
      
      act(() => {
        result.current.hideSessionExpired()
      })
      expect(result.current.showSessionExpired).toBe(false)
      
      act(() => {
        result.current.triggerSessionExpired()
      })
      expect(result.current.showSessionExpired).toBe(true)
    })
  })

  describe('hideSessionExpired', () => {
    it('should set showSessionExpired to false', () => {
      const { result } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      act(() => {
        result.current.triggerSessionExpired()
      })
      expect(result.current.showSessionExpired).toBe(true)
      
      act(() => {
        result.current.hideSessionExpired()
      })
      expect(result.current.showSessionExpired).toBe(false)
    })
  })

  describe('useSession hook', () => {
    it('should throw error when used outside SessionProvider', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      
      expect(() => {
        renderHook(() => useSession())
      }).toThrow('useSession must be used within a SessionProvider')
      
      consoleSpy.mockRestore()
    })

    it('should return context when used within SessionProvider', () => {
      const { result } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      expect(result.current).toHaveProperty('showSessionExpired')
      expect(result.current).toHaveProperty('triggerSessionExpired')
      expect(result.current).toHaveProperty('hideSessionExpired')
    })

    it('should maintain state across re-renders', () => {
      const { result, rerender } = renderHook(() => useSession(), {
        wrapper: SessionProvider,
      })
      
      act(() => {
        result.current.triggerSessionExpired()
      })
      
      rerender()
      
      expect(result.current.showSessionExpired).toBe(true)
    })
  })
})

