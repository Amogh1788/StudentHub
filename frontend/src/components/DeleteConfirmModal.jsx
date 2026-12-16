import { useState } from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import API from '../services/api';

function DeleteConfirmModal({ student, onClose, onStudentDeleted }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    try {
      setLoading(true);
      setError('');

      await API.delete(`/students/${student.id}`);

      onStudentDeleted();

    } catch (error) {
      setError(
        error.response?.data?.error || 'Failed to delete student.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container delete-modal">

        <div className="delete-icon">
          <AlertTriangle size={25} />
        </div>

        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <h2>Delete Student?</h2>

        <p>
          Are you sure you want to delete{' '}
          <strong>{student.name}</strong>?
          This action cannot be undone.
        </p>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            className="delete-btn"
            onClick={handleDelete}
            disabled={loading}
          >
            <Trash2 size={17} />
            {loading ? 'Deleting...' : 'Delete Student'}
          </button>
        </div>

      </div>
    </div>
  );
}

export default DeleteConfirmModal;