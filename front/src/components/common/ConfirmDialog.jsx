import Modal from './Modal';
import './ConfirmDialog.css';

const ConfirmDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirm Action', 
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger' // 'danger', 'warning', 'info'
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const footer = (
    <>
      <button onClick={onClose} className="btn btn-secondary">
        {cancelText}
      </button>
      <button onClick={handleConfirm} className={`btn btn-${type}`}>
        {confirmText}
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} footer={footer}>
      <div className="confirm-dialog-content">
        <p>{message}</p>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
