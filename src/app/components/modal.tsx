'use client'
import styles from './modal.module.css';

interface IProps {
    isVisible: boolean;
    onClose: () => void;
    onDelete: () => void;
}

const Modal: React.FC<IProps> = ({isVisible, onClose, onDelete}) => {

    const onConfirm = () => {
        onDelete()
    }

    const onCancel = () => {
        onClose()
    }

    return(
        <>
            {isVisible &&(
                <div className={styles.modal}>
                    <div className={styles.modalContent}>
                        <h2>Confirm Action</h2>
                        <p style={{marginTop: "2%"}}>Do you want to proceed?</p>
                        <div className={styles.modalButtons}>
                            <button onClick={onCancel} id="cancelBtn" className={styles.btnCancel}>Cancel</button>
                            <button onClick={onConfirm} id="yesBtn" className={styles.btnYes}>Yes</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}


export default Modal;