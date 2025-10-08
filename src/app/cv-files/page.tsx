'use client'
import { useEffect, useState } from 'react';
import { getCVFiles } from '../api/Api';
import AuthGuard from '../components/AuthGuard';
import Navbar from '../components/Navbar';
import styles from './cv-files.module.css';

interface CVFile {
  id: string;
  name: string;
  originalName: string;
  webViewLink: string;
  downloadUrl?: string;
  fileSize: number;
  uploadDate: string;
  employeeName?: string;
}

export default function CVFilesList() {
  const [cvFiles, setCvFiles] = useState<CVFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchCVFiles();
  }, []);

  const fetchCVFiles = async () => {
    try {
      setLoading(true);
      const data = await getCVFiles();
      if (data && !data.error) {
        setCvFiles(data.files);
      } else {
        setError('Failed to fetch CV files');
      }
    } catch {
      setError('Error fetching CV files');
    } finally {
      setLoading(false);
    }
  };

  // Pagination calculations
  const totalPages = Math.ceil(cvFiles.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = cvFiles.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPaginationButtons = () => {
    const buttons = [];
    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    const endPage = Math.min(totalPages, startPage + maxButtons - 1);

    if (endPage - startPage < maxButtons - 1) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`${styles.pageButton} ${i === currentPage ? styles.activePageButton : ''}`}
        >
          {i}
        </button>
      );
    }
    return buttons;
  };

  return (
    <AuthGuard>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>CV Files</h1>
        </div>

        {loading ? (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>Loading CV files...</p>
          </div>
        ) : error ? (
          <div className={styles.error}>
            <p>{error}</p>
            <button onClick={fetchCVFiles} className={styles.retryButton}>
              Retry
            </button>
          </div>
        ) : cvFiles.length === 0 ? (
          <div className={styles.empty}>
            <p>No CV files found</p>
          </div>
        ) : (
          <>
            <div className={styles.filesGrid}>
              {currentItems.map((file) => (
                <div key={file.id} className={styles.fileCard}>
                  <div className={styles.fileIcon}>
                    📄
                  </div>
                  <div className={styles.fileInfo}>
                    <h3 className={styles.fileName}>{file.name}</h3>
                  </div>
                  <div className={styles.fileActions}>
                    <button
                      onClick={() => window.open(file.webViewLink, '_blank')}
                      className={styles.downloadButton}
                    >
                      View File
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {totalPages > 1 && (
              <div className={styles.pagination}>
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={styles.paginationButton}
                >
                  Previous
                </button>
                
                {renderPaginationButtons()}
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={styles.paginationButton}
                >
                  Next
                </button>
                
                <span className={styles.pageInfo}>
                  Page {currentPage} of {totalPages} ({cvFiles.length} total items)
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </AuthGuard>
  );
}
