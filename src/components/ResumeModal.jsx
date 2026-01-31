import { useEffect, useState } from 'react';
import Modal from "./ui/Modal";
import Button from "./ui/Button";

const ResumeModal = ({ applicationId, onClose }) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let url;
    const fetchResume = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/applications/${applicationId}/resume`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        if (!res.ok) throw new Error('Could not fetch resume');
        const b = await res.blob();
        url = URL.createObjectURL(b);
        setBlobUrl(url);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchResume();

    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [applicationId]);

  return (
    <Modal isOpen={true} onClose={onClose} title="Resume Preview" maxWidth="max-w-4xl">
      <div className="flex flex-col h-[70vh]">
        {loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        )}

        {!loading && !blobUrl && (
          <div className="flex-1 flex items-center justify-center text-secondary-500">
            No resume available or failed to load.
          </div>
        )}

        {blobUrl && (
          <div className="flex-1 bg-secondary-100 rounded-lg overflow-hidden relative">
            <iframe src={blobUrl} title="Resume" className="w-full h-full" />
          </div>
        )}

        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-secondary-100">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          {blobUrl && (
            <a href={blobUrl} download="resume">
              <Button>Download Resume</Button>
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ResumeModal;
