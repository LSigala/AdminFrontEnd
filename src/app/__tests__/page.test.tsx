import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Login from '../page'
import * as Api from '../api/Api'

// Mock the API module
jest.mock('../api/Api')

describe('Login Page', () => {
  const mockPush = jest.fn()
  const mockRouter = {
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
  }

  const mockSearchParams = {
    get: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(useSearchParams as jest.Mock).mockReturnValue(mockSearchParams)
    delete (window as unknown as { location: unknown }).location
    ;(window as unknown as { location: { href: string } }).location = { href: '' }
  })

  it('should render login form', () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    
    render(<Login />)
    
    expect(screen.getByText('Welcome Back')).toBeInTheDocument()
    expect(screen.getByText('Sign in to your admin account')).toBeInTheDocument()
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('should show success message from query params', () => {
    const message = 'Account created successfully!'
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(message)
    
    render(<Login />)
    
    expect(screen.getByText(message)).toBeInTheDocument()
  })

  it('should update email input on change', () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    
    render(<Login />)
    
    const emailInput = screen.getByLabelText('Email Address') as HTMLInputElement
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    
    expect(emailInput.value).toBe('test@example.com')
  })

  it('should update password input on change', () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    
    render(<Login />)
    
    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    
    expect(passwordInput.value).toBe('password123')
  })

  it('should successfully login and redirect to dashboard', async () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    const mockToken = 'test-token-123'
    ;(Api.logUserIn as jest.Mock).mockResolvedValue(mockToken)
    
    render(<Login />)
    
    const emailInput = screen.getByLabelText('Email Address')
    const passwordInput = screen.getByLabelText('Password')
    const submitButton = screen.getByRole('button', { name: /sign in/i })
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(Api.logUserIn).toHaveBeenCalledWith('test@example.com', 'password123')
    })
    
    expect(localStorage.setItem).toHaveBeenCalledWith('x-access-token', mockToken)
    expect(window.location.href).toBe('/dashboard')
  })

  it('should show error message on invalid credentials', async () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    ;(Api.logUserIn as jest.Mock).mockResolvedValue('invalid_credentials')
    
    render(<Login />)
    
    const emailInput = screen.getByLabelText('Email Address')
    const passwordInput = screen.getByLabelText('Password')
    const submitButton = screen.getByRole('button', { name: /sign in/i })
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument()
    })
  })

  it('should show error message on API failure', async () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    ;(Api.logUserIn as jest.Mock).mockRejectedValue(new Error('API error'))
    
    render(<Login />)
    
    const emailInput = screen.getByLabelText('Email Address')
    const passwordInput = screen.getByLabelText('Password')
    const submitButton = screen.getByRole('button', { name: /sign in/i })
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('An error occurred during login')).toBeInTheDocument()
    })
  })

  it('should disable submit button during loading', async () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    ;(Api.logUserIn as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    render(<Login />)
    
    const emailInput = screen.getByLabelText('Email Address')
    const passwordInput = screen.getByLabelText('Password')
    const submitButton = screen.getByRole('button', { name: /sign in/i })
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(submitButton).toBeDisabled()
      expect(screen.getByText('Signing In...')).toBeInTheDocument()
    })
  })

  it('should have a link to signup page', () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    
    render(<Login />)
    
    const signupLink = screen.getByText('Sign up here')
    expect(signupLink).toHaveAttribute('href', '/signup')
  })

  it('should clear error when submitting again', async () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    ;(Api.logUserIn as jest.Mock).mockResolvedValue('invalid_credentials')
    
    render(<Login />)
    
    const emailInput = screen.getByLabelText('Email Address')
    const passwordInput = screen.getByLabelText('Password')
    const submitButton = screen.getByRole('button', { name: /sign in/i })
    
    // First submission with error
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument()
    })
    
    // Second submission - error should clear
    ;(Api.logUserIn as jest.Mock).mockResolvedValue('valid-token')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.queryByText('Invalid email or password')).not.toBeInTheDocument()
    })
  })

  it('should require email and password fields', () => {
    ;(mockSearchParams.get as jest.Mock).mockReturnValue(null)
    
    render(<Login />)
    
    const emailInput = screen.getByLabelText('Email Address')
    const passwordInput = screen.getByLabelText('Password')
    
    expect(emailInput).toBeRequired()
    expect(passwordInput).toBeRequired()
  })
})

