import { render, screen, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { withAuth } from '../withAuth'

// Test component
const TestComponent = ({ name }: { name: string }) => {
  return <div>Hello, {name}!</div>
}

describe('withAuth HOC', () => {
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
  })

  it('should render wrapped component when authenticated', async () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue('valid-token')
    
    const WrappedComponent = withAuth(TestComponent)
    
    render(<WrappedComponent name="John" />)
    
    expect(screen.getByText('Hello, John!')).toBeInTheDocument()
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('should redirect to login when no token exists', async () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue(null)
    
    const WrappedComponent = withAuth(TestComponent)
    
    render(<WrappedComponent name="John" />)
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  it('should redirect to login when token is empty string', async () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue('')
    
    const WrappedComponent = withAuth(TestComponent)
    
    render(<WrappedComponent name="John" />)
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  it('should redirect to login when token is only whitespace', async () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue('   ')
    
    const WrappedComponent = withAuth(TestComponent)
    
    render(<WrappedComponent name="John" />)
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  it('should handle localStorage errors', async () => {
    ;(localStorage.getItem as jest.Mock).mockImplementation(() => {
      throw new Error('localStorage error')
    })
    
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
    
    const WrappedComponent = withAuth(TestComponent)
    
    render(<WrappedComponent name="John" />)
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/')
    })
    
    expect(consoleSpy).toHaveBeenCalled()
    
    consoleSpy.mockRestore()
  })

  it('should pass props to wrapped component', async () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue('valid-token')
    
    const ComplexComponent = ({ name, age }: { name: string; age: number }) => (
      <div>
        {name} is {age} years old
      </div>
    )
    
    const WrappedComponent = withAuth(ComplexComponent)
    
    render(<WrappedComponent name="Jane" age={30} />)
    
    expect(screen.getByText('Jane is 30 years old')).toBeInTheDocument()
  })

  it('should check authentication on every mount', async () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue('token')
    
    const WrappedComponent = withAuth(TestComponent)
    
    const { unmount } = render(<WrappedComponent name="Test1" />)
    
    expect(localStorage.getItem).toHaveBeenCalledWith('x-access-token')
    
    unmount()
    
    // Clear and remount
    jest.clearAllMocks()
    
    render(<WrappedComponent name="Test2" />)
    
    await waitFor(() => {
      expect(localStorage.getItem).toHaveBeenCalledWith('x-access-token')
    })
  })

  it('should render component even while checking auth', () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue('valid-token')
    
    const WrappedComponent = withAuth(TestComponent)
    
    render(<WrappedComponent name="John" />)
    
    // Component should render immediately (no loading state)
    expect(screen.getByText('Hello, John!')).toBeInTheDocument()
  })

  it('should work with components that have no props', async () => {
    ;(localStorage.getItem as jest.Mock).mockReturnValue('valid-token')
    
    const SimpleComponent = () => <div>Simple Component</div>
    
    const WrappedComponent = withAuth(SimpleComponent)
    
    render(<WrappedComponent />)
    
    expect(screen.getByText('Simple Component')).toBeInTheDocument()
  })
})

