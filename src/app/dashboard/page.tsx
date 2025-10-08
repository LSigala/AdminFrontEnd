'use client'
import { useEffect, useState } from "react";
import { metrics } from "../api/Api";
import Navbar from '../components/Navbar';
import styles from './dashboard.module.css';
import AuthGuard from "../components/AuthGuard";

interface request {
    requestInfo: [];
    requests_number: number;
    topEmployees: [];
    topSkills: [];
  }
  

export default function Dashboard() {
    const [data, setData] = useState<request[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await metrics()
            setData(response)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false);
        }
    }
        
    useEffect(() => {
        fetchData()
    }, []);

    // Pagination calculations for requestInfo table
    const requestInfo = data.length > 0 ? data[0].requestInfo : [];
    const totalPages = Math.ceil(requestInfo.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentRequests = requestInfo.slice(indexOfFirstItem, indexOfLastItem);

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
                    <h1 className={styles.title}>Dashboard</h1>
                </div>
                {loading ? (
                    <div className={styles.loading}>
                        <div className={styles.spinner}></div>
                        <p>Loading employees...</p>
                    </div>
                ) : (
                    <div>
                        <div style={{display: "flex", justifyContent: "space-between"}}>
                            <div className={styles.filesGrid}>
                                <div className={styles.fileCard}>
                                <h1 style={{textAlign: "center", fontSize: 25}}>Total Number Of Requests</h1>
                                    <div style={{marginTop: "25%", fontSize: 50, textAlign: "center"}}>
                                        {data[0].requests_number}
                                    </div>
                                </div>
                                <div className={styles.fileCard}>
                                <h1 style={{textAlign: "center", fontSize: 25}}>Top Employees</h1>
                                {data[0].topEmployees.map((employees, index) => (
                                    <div key={index} style={{justifyContent: "space-between", display: "flex", fontSize: 20, marginTop: 15}}>
                                        <p style={{width: "70%"}}>{employees[0]}</p>
                                        <p>{employees[1]}</p>
                                    </div>
                                ))}
                                </div>
                                <div className={styles.fileCard}>
                                <h1 style={{textAlign: "center", fontSize: 25}}>Top Skills</h1>
                                {data[0].topSkills.map((skills, index) => (
                                    <div key={index} style={{justifyContent: "space-between", display: "flex", fontSize: 20, marginTop: 15}}>
                                        <p style={{width: "70%"}}>{skills[0]}</p>
                                        <p>{skills[1]}</p>
                                    </div>
                                ))}
                                </div>
                            </div>
                        </div>
                        <div className={styles.tableContainer}>
                            <table className={styles.table}>
                            <thead>
                                <tr>
                                <th>Created At</th>
                                <th>Requester</th>
                                <th>Request Content</th>
                                <th>Employees Requested</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentRequests.map((request: { id: string; created_at: string; requester: string; request_content: string; candidates: string }) => (
                                <tr key={request.id}>
                                    <td className={styles.nameCell}>{request.created_at}</td>
                                    <td>{request.requester}</td>
                                    <td>{request.request_content.includes("<p>") ? request.request_content.replace("<p>", "").replace("</p>", "") : request.request_content}</td>
                                    <td>{request.candidates}</td>
                                </tr>
                                ))}
                            </tbody>
                            </table>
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
                                    Page {currentPage} of {totalPages} ({requestInfo.length} total items)
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AuthGuard>
    );
}
