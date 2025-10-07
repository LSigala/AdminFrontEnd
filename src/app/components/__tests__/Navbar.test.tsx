import { render, screen, fireEvent } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import Navbar from '../Navbar'
import * as Api from '../../api/Api'

// Mock the API module
jest.mock('../../api/Api')

describe('Navbar Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    delete (window as unknown as { location: unknown }).location
    ;(window as unknown as { location: { href: string } }).location = { href: '' }
  })

  it('should render navbar with all navigation links', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/dashboard')
    
    render(<Navbar />)
    
    expect(screen.getByText('Admin Panel')).toBeInTheDocument()
    expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Employees').length).toBeGreaterThan(0)
    expect(screen.getAllByText('CV Files').length).toBeGreaterThan(0)
    expect(screen.getAllByText('CSV Upload').length).toBeGreaterThan(0)
  })

  it('should highlight active link based on current pathname', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/employees')
    
    const { container } = render(<Navbar />)
    
    // Check desktop nav
    const navLinks = container.querySelectorAll('a[class*="navLink"]')
    const employeesLink = Array.from(navLinks).find(
      link => link.textContent?.includes('Employees') && !link.textContent?.includes('CSV')
    )
    
    expect(employeesLink?.className).toContain('active')
  })

  it('should call logOut and redirect when logout button is clicked', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/dashboard')
    ;(Api.logOut as jest.Mock).mockResolvedValue(undefined)
    
    render(<Navbar />)
    
    const logoutButtons = screen.getAllByText('Logout')
    const desktopLogoutButton = logoutButtons[0]
    
    fireEvent.click(desktopLogoutButton)
    
    expect(Api.logOut).toHaveBeenCalledTimes(1)
    expect(window.location.href).toBe('/')
  })

  it('should toggle mobile menu when hamburger button is clicked', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/dashboard')
    
    const { container } = render(<Navbar />)
    
    const mobileMenuButton = screen.getByLabelText('Toggle mobile menu')
    
    // Initially, mobile menu should not be open
    const mobileMenuBefore = container.querySelector('div[class*="mobileMenu"]')
    expect(mobileMenuBefore?.className).not.toContain('mobileMenuOpen')
    
    // Click to open
    fireEvent.click(mobileMenuButton)
    
    const mobileMenuAfter = container.querySelector('div[class*="mobileMenu"]')
    expect(mobileMenuAfter?.className).toContain('mobileMenuOpen')
    
    // Click to close
    fireEvent.click(mobileMenuButton)
    
    const mobileMenuFinal = container.querySelector('div[class*="mobileMenu"]')
    expect(mobileMenuFinal?.className).not.toContain('mobileMenuOpen')
  })

  it('should close mobile menu when a mobile nav link is clicked', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/dashboard')
    
    const { container } = render(<Navbar />)
    
    // Open mobile menu
    const mobileMenuButton = screen.getByLabelText('Toggle mobile menu')
    fireEvent.click(mobileMenuButton)
    
    // Click a mobile nav link
    const mobileLinks = container.querySelectorAll('a[class*="mobileNavLink"]')
    const firstMobileLink = mobileLinks[0]
    fireEvent.click(firstMobileLink)
    
    // Mobile menu should be closed
    const mobileMenu = container.querySelector('div[class*="mobileMenu"]')
    expect(mobileMenu?.className).not.toContain('mobileMenuOpen')
  })

  it('should have correct href attributes for all links', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/dashboard')
    
    render(<Navbar />)
    
    // Check brand link
    const brandLink = screen.getByText('Admin Panel').closest('a')
    expect(brandLink).toHaveAttribute('href', '/dashboard')
    
    // Check if links exist (there are desktop and mobile versions)
    const dashboardLinks = screen.getAllByRole('link', { name: /Dashboard/i })
    expect(dashboardLinks.length).toBeGreaterThan(0)
    
    const employeeLinks = screen.getAllByRole('link', { name: /Employees/i })
    expect(employeeLinks.length).toBeGreaterThan(0)
  })

  it('should render logout button in mobile menu', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/dashboard')
    ;(Api.logOut as jest.Mock).mockResolvedValue(undefined)
    
    render(<Navbar />)
    
    // Open mobile menu
    const mobileMenuButton = screen.getByLabelText('Toggle mobile menu')
    fireEvent.click(mobileMenuButton)
    
    // There should be 2 logout buttons (desktop and mobile)
    const logoutButtons = screen.getAllByText('Logout')
    expect(logoutButtons.length).toBe(2)
    
    // Click mobile logout button
    const mobileLogoutButton = logoutButtons[1]
    fireEvent.click(mobileLogoutButton)
    
    expect(Api.logOut).toHaveBeenCalled()
  })

  it('should apply hamburger open class when mobile menu is open', () => {
    ;(usePathname as jest.Mock).mockReturnValue('/dashboard')
    
    const { container } = render(<Navbar />)
    
    const hamburger = container.querySelector('span[class*="hamburger"]')
    expect(hamburger?.className).not.toContain('hamburgerOpen')
    
    const mobileMenuButton = screen.getByLabelText('Toggle mobile menu')
    fireEvent.click(mobileMenuButton)
    
    expect(hamburger?.className).toContain('hamburgerOpen')
  })
})

