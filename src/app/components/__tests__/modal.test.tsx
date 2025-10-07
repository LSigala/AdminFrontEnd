import { render, screen, fireEvent } from '@testing-library/react'
import Modal from '../modal'

describe('Modal Component', () => {
  const mockOnClose = jest.fn()
  const mockOnDelete = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render when isVisible is true', () => {
    render(
      <Modal
        isVisible={true}
        onClose={mockOnClose}
        onDelete={mockOnDelete}
      />
    )
    
    expect(screen.getByText('Confirm Action')).toBeInTheDocument()
    expect(screen.getByText('Do you want to proceed?')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
    expect(screen.getByText('Yes')).toBeInTheDocument()
  })

  it('should not render when isVisible is false', () => {
    render(
      <Modal
        isVisible={false}
        onClose={mockOnClose}
        onDelete={mockOnDelete}
      />
    )
    
    expect(screen.queryByText('Confirm Action')).not.toBeInTheDocument()
  })

  it('should call onClose when Cancel button is clicked', () => {
    render(
      <Modal
        isVisible={true}
        onClose={mockOnClose}
        onDelete={mockOnDelete}
      />
    )
    
    const cancelButton = screen.getByText('Cancel')
    fireEvent.click(cancelButton)
    
    expect(mockOnClose).toHaveBeenCalledTimes(1)
    expect(mockOnDelete).not.toHaveBeenCalled()
  })

  it('should call onDelete when Yes button is clicked', () => {
    render(
      <Modal
        isVisible={true}
        onClose={mockOnClose}
        onDelete={mockOnDelete}
      />
    )
    
    const yesButton = screen.getByText('Yes')
    fireEvent.click(yesButton)
    
    expect(mockOnDelete).toHaveBeenCalledTimes(1)
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('should have correct button ids', () => {
    render(
      <Modal
        isVisible={true}
        onClose={mockOnClose}
        onDelete={mockOnDelete}
      />
    )
    
    expect(screen.getByText('Cancel')).toHaveAttribute('id', 'cancelBtn')
    expect(screen.getByText('Yes')).toHaveAttribute('id', 'yesBtn')
  })

  it('should apply correct CSS classes', () => {
    const { container } = render(
      <Modal
        isVisible={true}
        onClose={mockOnClose}
        onDelete={mockOnDelete}
      />
    )
    
    const modalDiv = container.querySelector('div[class*="modal"]')
    expect(modalDiv).toBeInTheDocument()
    
    const modalContent = container.querySelector('div[class*="modalContent"]')
    expect(modalContent).toBeInTheDocument()
  })
})

