'use client'
import styles from './modal.module.css';

interface SessionExpiredModalProps {
  isVisible: boolean;
  onLogout: () => void;
}

const SessionExpiredModal: React.FC<SessionExpiredModalProps> = ({ isVisible, onLogout }) => {
  return (
    <>
      {isVisible && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <div className={styles.modalIcon}>⚠️</div>
            <h2>Session Expired</h2>
            <p style={{ marginTop: "2%", marginBottom: "5%" }}>
              Your session has expired. You are not logged in anymore. 
              Please log in again to continue.
            </p>
            <div className={styles.modalButtons}>
              <button 
                onClick={onLogout} 
                id="logoutBtn" 
                className={styles.btnYes}
                style={{ width: '100%' }}
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SessionExpiredModal;

