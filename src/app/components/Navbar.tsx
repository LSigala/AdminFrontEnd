'use client'
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logOut } from '../api/Api';
import styles from './navbar.module.css';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const handleLogout = () => {
    logOut();
    window.location.href = '/';
  };

  const isActive = (path: string) => {
    return pathname === path;
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navbarContainer}>
        {/* Logo/Brand */}
        <div className={styles.brand}>
          <Link href="/dashboard" className={styles.brandLink}>
            <span className={styles.brandIcon}>👥</span>
            <span className={styles.brandText}>Admin Panel</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className={styles.navMenu}>
          <Link 
            href="/dashboard" 
            className={`${styles.navLink} ${isActive('/dashboard') ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>📊</span>
            Dashboard
          </Link>
          
          <Link 
            href="/employees" 
            className={`${styles.navLink} ${isActive('/employees') ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>👥</span>
            Employees
          </Link>
          
          <Link 
            href="/cv-files" 
            className={`${styles.navLink} ${isActive('/cv-files') ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>📄</span>
            CV Files
          </Link>
          
          <Link 
            href="/employees/csv-upload" 
            className={`${styles.navLink} ${isActive('/employees/csv-upload') ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>📊</span>
            CSV Upload
          </Link>
        </div>

        {/* User Actions */}
        <div className={styles.userActions}>
          <button 
            onClick={handleLogout}
            className={styles.logoutButton}
            title="Logout"
          >
            <span className={styles.navIcon}>🚪</span>
            Logout
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className={styles.mobileMenuButton}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          <span className={`${styles.hamburger} ${isMobileMenuOpen ? styles.hamburgerOpen : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <div className={styles.mobileMenuContent}>
          <Link 
            href="/dashboard" 
            className={`${styles.mobileNavLink} ${isActive('/dashboard') ? styles.active : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📊</span>
            Dashboard
          </Link>
          
          <Link 
            href="/employees" 
            className={`${styles.mobileNavLink} ${isActive('/employees') ? styles.active : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>👥</span>
            Employees
          </Link>
          
          <Link 
            href="/cv-files" 
            className={`${styles.mobileNavLink} ${isActive('/cv-files') ? styles.active : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📄</span>
            CV Files
          </Link>
          
          <Link 
            href="/employees/csv-upload" 
            className={`${styles.mobileNavLink} ${isActive('/employees/csv-upload') ? styles.active : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className={styles.navIcon}>📊</span>
            CSV Upload
          </Link>
          
          <button 
            onClick={handleLogout}
            className={styles.mobileLogoutButton}
          >
            <span className={styles.navIcon}>🚪</span>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}




