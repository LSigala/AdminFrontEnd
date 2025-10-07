'use client'
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getEmployees, deleteEmployee } from '../api/Api';
import AuthGuard from '../components/AuthGuard';
import Navbar from '../components/Navbar';
import styles from './employees.module.css';
import Modal from '../components/modal';

interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  seniority: string;
  location: string;
  cv?: string;
}

export default function EmployeesList() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [renderModal, setRenderModal] = useState(false);
  const [userDeleteId, setUserDeleteId] = useState("");
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredEmployees(employees);
    } else {
      const filtered = employees.filter(employee => 
        employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.seniority.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (employee.cv && employee.cv.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredEmployees(filtered);
    }
  }, [employees, searchQuery]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await getEmployees();
      if (data && !data.error) {
        setEmployees(data);
      } else {
        setError('Failed to fetch employees');
      }
    } catch (error) {
      setError('Error fetching employees');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirmation = async (id: string) => {
    setRenderModal(true)
    setUserDeleteId(id)
  }

  const handleDelete = async (id: string) => {
    setRenderModal(false)
    try {
      setDeleteLoading(id);
      const result = await deleteEmployee(id);
      if (result && !result.error) {
        const updatedEmployees = employees.filter(emp => emp.id !== id);
        setEmployees(updatedEmployees);
        setFilteredEmployees(updatedEmployees);
      } else {
        alert('Failed to delete employee');
      }
    } catch (error) {
      alert('Error deleting employee');
    } finally {
      setDeleteLoading(null);
    }
  };


  return (
    <AuthGuard>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Employees</h1>
          <div className={styles.actions}>
            <Link href="/employees/new" className={styles.addButton}>
              Add New Employee
            </Link>
          </div>
        </div>
        
        <div className={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search employees by name, email, position, seniority, location, or CV..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        
        <Modal
        isVisible={renderModal}
        onClose={() => setRenderModal(false)}
        onDelete={() => handleDelete(userDeleteId)}
        />

        {loading ? (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Loading employees...</p>
          </div>
        ) : error ? (
          <div className={styles.error}>
            <p>{error}</p>
            <button onClick={fetchEmployees} className={styles.retryButton}>
              Retry
            </button>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className={styles.empty}>
            <p>{searchQuery ? 'No employees found matching your search' : 'No employees found'}</p>
            {searchQuery ? (
              <button 
                onClick={() => setSearchQuery('')} 
                className={styles.clearSearchButton}
              >
                Clear Search
              </button>
            ) : (
              <Link href="/employees/new" className={styles.addButton}>
                Add First Employee
              </Link>
            )}
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Position</th>
                  <th>Seniority</th>
                  <th>Location</th>
                  <th>CV</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td className={styles.nameCell}>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.position}</td>
                    <td>{employee.seniority}</td>
                    <td>{employee.location}</td>
                    <td>
                      {employee.cv ? (
                        <a 
                          href={employee.cv} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={styles.cvLink}
                        >
                          View CV
                        </a>
                      ) : (
                        <span className={styles.noCv}>No CV</span>
                      )}
                    </td>
                    <td className={styles.actionsCell}>
                      <Link 
                        href={`/employees/edit/${employee.id}`}
                        className={styles.editButton}
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteConfirmation(employee.id)}
                        className={styles.deleteButton}
                        disabled={deleteLoading === employee.id}
                      >
                        {deleteLoading === employee.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
