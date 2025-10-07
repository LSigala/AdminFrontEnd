'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getEmployee, updateEmployee } from '../../../api/Api';
import AuthGuard from '../../../components/AuthGuard';
import Navbar from '../../../components/Navbar';
import styles from '../../employee-form.module.css';

interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  seniority: string;
  location: string;
  cv?: string;
}

export default function EditEmployee({ params }: { params: { id: string } }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    position: '',
    seniority: '',
    location: '',
    cv: ''
  });
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchEmployee();
  }, [params.id]);

  const fetchEmployee = async () => {
    try {
      setLoadingData(true);
      const data = await getEmployee(params.id);
      if (data && !data.error) {
        setFormData({
          name: data[0].name || '',
          email: data[0].email || '',
          position: data[0].position || '',
          seniority: data[0].seniority || '',
          location: data[0].location || '',
          cv: data[0].cv || ''
        });
      } else {
        setError('Failed to load employee data');
      }
    } catch (error) {
      setError('Error loading employee data');
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await updateEmployee(Number(params.id), formData);
      if (result && !result.error && !result.message) {
        router.push('/employees');
      } else {
        setError('Failed to update employee');
      }
    } catch (error) {
      setError('Error updating employee');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <AuthGuard>
        <div className={styles.container}>
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Loading employee data...</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Edit Employee</h1>
        </div>

        <div className={styles.formContainer}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label htmlFor="name" className={styles.label}>
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="email" className={styles.label}>
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="position" className={styles.label}>
                  Position *
                </label>
                <input
                  type="text"
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  className={styles.input}
                  required
                />
              </div>

               <div className={styles.inputGroup}>
                 <label htmlFor="seniority" className={styles.label}>
                   Seniority *
                 </label>
                 <select
                   id="seniority"
                   name="seniority"
                   value={formData.seniority}
                   onChange={handleChange}
                   className={styles.select}
                   required
                 >
                   <option value="">Select Seniority Level</option>
                   <option value="Jr">Jr</option>
                   <option value="Mid">Mid</option>
                   <option value="Sr">Sr</option>
                   <option value="Lead">Lead</option>
                   <option value="Principal">Principal</option>
                   <option value="Staff">Staff</option>
                   <option value="Director">Director</option>
                   <option value="VP">VP</option>
                   <option value="C-Level">C-Level</option>
                 </select>
               </div>

               <div className={styles.inputGroup}>
                 <label htmlFor="location" className={styles.label}>
                   Location *
                 </label>
                 <input
                   type="text"
                   id="location"
                   name="location"
                   value={formData.location}
                   onChange={handleChange}
                   className={styles.input}
                   placeholder="e.g., New York, NY"
                   required
                 />
               </div>

               <div className={styles.inputGroup}>
                 <label htmlFor="cv" className={styles.label}>
                   CV (URL)
                 </label>
                 <input
                   type="url"
                   id="cv"
                   name="cv"
                   value={formData.cv}
                   onChange={handleChange}
                   className={styles.input}
                   placeholder="e.g., https://example.com/cv.pdf"
                 />
                 <small className={styles.helpText}>
                   Enter the URL to the employee's CV or resume
                 </small>
               </div>
            </div>

            {error && (
              <div className={styles.error}>
                {error}
              </div>
            )}

            <div className={styles.buttonGroup}>
              <button 
                type="submit" 
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Employee'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AuthGuard>
  );
}
