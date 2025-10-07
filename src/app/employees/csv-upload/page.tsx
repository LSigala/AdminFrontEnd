'use client'
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { uploadCSV, deleteCSV, updateCSV } from '../../api/Api';
import AuthGuard from '../../components/AuthGuard';
import Navbar from '../../components/Navbar';
import styles from './csv-upload.module.css';

type Mode = 'upload' | 'delete' | 'update';

export default function CSVUpload() {
  const [mode, setMode] = useState<Mode>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadResults, setUploadResults] = useState<any>(null);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Check file type
      if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
        setError('Please upload a CSV file');
        return;
      }
      
      // Check file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      
      setFile(selectedFile);
      setError('');
      setSuccess('');
      setUploadResults(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a CSV file');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      let result;
      if (mode === 'upload') {
        result = await uploadCSV(formData);
      } else if (mode === 'delete') {
        result = await deleteCSV(formData);
      } else {
        result = await updateCSV(formData);
      }
      
      if (result && !result.error && result != "User email already exists") {
        const action = mode === 'upload' ? 'uploaded' : mode === 'delete' ? 'deleted' : 'updated';
        setSuccess(`CSV file ${action} successfully!`);
        setUploadResults(result);
        setFile(null);
        // Reset file input
        const fileInput = document.getElementById('file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        const action = mode === 'upload' ? 'upload' : mode === 'delete' ? 'delete' : 'update';
        setError(`Failed to ${action} CSV file: ` + result);
      }
    } catch (error) {
      const action = mode === 'upload' ? 'uploading' : mode === 'delete' ? 'deleting' : 'updating';
      setError(`Error ${action} CSV file`);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <AuthGuard>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>
            {mode === 'upload' ? 'Upload Employee CSV' : 
             mode === 'delete' ? 'Delete Employees via CSV' : 
             'Update Employees via CSV'}
          </h1>
          <div className={styles.modeSelector}>
            <button
              type="button"
              className={`${styles.modeButton} ${mode === 'upload' ? styles.modeButtonActive : ''}`}
              onClick={() => {
                setMode('upload');
                setFile(null);
                setError('');
                setSuccess('');
                setUploadResults(null);
                const fileInput = document.getElementById('file') as HTMLInputElement;
                if (fileInput) fileInput.value = '';
              }}
            >
              Upload Mode
            </button>
            <button
              type="button"
              className={`${styles.modeButton} ${mode === 'delete' ? styles.modeButtonActive : ''}`}
              onClick={() => {
                setMode('delete');
                setFile(null);
                setError('');
                setSuccess('');
                setUploadResults(null);
                const fileInput = document.getElementById('file') as HTMLInputElement;
                if (fileInput) fileInput.value = '';
              }}
            >
              Delete Mode
            </button>
            <button
              type="button"
              className={`${styles.modeButton} ${mode === 'update' ? styles.modeButtonActive : ''}`}
              onClick={() => {
                setMode('update');
                setFile(null);
                setError('');
                setSuccess('');
                setUploadResults(null);
                const fileInput = document.getElementById('file') as HTMLInputElement;
                if (fileInput) fileInput.value = '';
              }}
            >
              Update Mode
            </button>
          </div>
        </div>

        <div className={styles.formContainer}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="file" className={styles.label}>
                Select CSV File *
              </label>
              <div className={styles.fileInputContainer}>
                <input
                  type="file"
                  id="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className={styles.fileInput}
                  required
                />
                <label htmlFor="file" className={styles.fileInputLabel}>
                  Choose CSV File
                </label>
              </div>
              {file && (
                <div className={styles.fileInfo}>
                  <p><strong>Selected file:</strong> {file.name}</p>
                  <p><strong>Size:</strong> {formatFileSize(file.size)}</p>
                </div>
              )}
            </div>

            <div className={styles.requirements}>
              <h3>CSV Requirements:</h3>
              {mode === 'upload' ? (
                <ul>
                  <li>File format: CSV (Comma Separated Values)</li>
                  <li>Maximum file size: 5MB</li>
                  <li>Required columns: name, email, position, seniority, location</li>
                  <li>Seniority options: Junior, Mid-Level, Senior, Lead, Principal, Staff, Director, VP, C-Level</li>
                  <li>Location format: City, State (e.g., New York NY)</li>
                  <li>First row should contain column headers</li>
                </ul>
              ) : mode === 'delete' ? (
                <ul>
                  <li>File format: CSV (Comma Separated Values)</li>
                  <li>Maximum file size: 5MB</li>
                  <li>Required column: email (employees will be deleted by email)</li>
                  <li>First row should contain column header: "email"</li>
                  <li><strong>Warning:</strong> This action will permanently delete employees from the database</li>
                  <li>Ensure email addresses are correct before proceeding</li>
                </ul>
              ) : (
                <ul>
                  <li>File format: CSV (Comma Separated Values)</li>
                  <li>Maximum file size: 5MB</li>
                  <li>Required column: email (to identify employees) + any columns to update</li>
                  <li>Updatable columns: name, position, seniority, location</li>
                  <li>Seniority options: Junior, Mid-Level, Senior, Lead, Principal, Staff, Director, VP, C-Level</li>
                  <li>Location format: City, State (e.g., New York NY)</li>
                  <li>First row should contain column headers</li>
                  <li>Only include columns you want to update (email is always required)</li>
                </ul>
              )}
            </div>

            {error && (
              <div className={styles.error}>
                {error}
              </div>
            )}

            {success && (
              <div className={styles.success}>
                {success}
              </div>
            )}

            <div className={styles.buttonGroup}>
              <button 
                type="submit" 
                className={`${styles.submitButton} ${mode === 'delete' ? styles.deleteButton : mode === 'update' ? styles.updateButton : ''}`}
                disabled={loading || !file}
              >
                {loading 
                  ? 'Processing...' 
                  : mode === 'upload' 
                    ? 'Upload CSV' 
                    : mode === 'delete'
                      ? 'Delete Employees'
                      : 'Update Employees'
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </AuthGuard>
  );
}
