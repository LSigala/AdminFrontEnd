import { render, screen, fireEvent } from '@testing-library/react'
import SessionExpiredModal from '../SessionExpiredModal'

describe('SessionExpiredModal Component', () => {
  const mockOnLogout = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render when isVisible is true', () => {
    render(
      <SessionExpiredModal
        isVisible={true}
        onLogout={mockOnLogout}
      />
    )
    
    expect(screen.getByText('Session Expired')).toBeInTheDocument()
    expect(screen.getByText(/Your session has expired/i)).toBeInTheDocument()
    expect(screen.getByText(/You are not logged in anymore/i)).toBeInTheDocument()
    expect(screen.getByText('Log Out')).toBeInTheDocument()
  })

  it('should not render when isVisible is false', () => {
    render(
      <SessionExpiredModal
        isVisible={false}
        onLogout={mockOnLogout}
      />
    )
    
    expect(screen.queryByText('Session Expired')).not.toBeInTheDocument()
  })

  it('should call onLogout when Log Out button is clicked', () => {
    render(
      <SessionExpiredModal
        isVisible={true}
        onLogout={mockOnLogout}
      />
    )
    
    const logoutButton = screen.getByText('Log Out')
    fireEvent.click(logoutButton)
    
    expect(mockOnLogout).toHaveBeenCalledTimes(1)
  })

  it('should have correct button id', () => {
    render(
      <SessionExpiredModal
        isVisible={true}
        onLogout={mockOnLogout}
      />
    )
    
    expect(screen.getByText('Log Out')).toHaveAttribute('id', 'logoutBtn')
  })

  it('should display warning icon', () => {
    const { container } = render(
      <SessionExpiredModal
        isVisible={true}
        onLogout={mockOnLogout}
      />
    )
    
    const icon = container.querySelector('div[class*="modalIcon"]')
    expect(icon).toBeInTheDocument()
    expect(icon?.textContent).toBe('⚠️')
  })

  it('should apply modal CSS classes', () => {
    const { container } = render(
      <SessionExpiredModal
        isVisible={true}
        onLogout={mockOnLogout}
      />
    )
    
    const modalDiv = container.querySelector('div[class*="modal"]')
    expect(modalDiv).toBeInTheDocument()
    
    const modalContent = container.querySelector('div[class*="modalContent"]')
    expect(modalContent).toBeInTheDocument()
  })

  it('should display full-width logout button', () => {
    render(
      <SessionExpiredModal
        isVisible={true}
        onLogout={mockOnLogout}
      />
    )
    
    const logoutButton = screen.getByText('Log Out')
    expect(logoutButton).toHaveStyle({ width: '100%' })
  })
})

