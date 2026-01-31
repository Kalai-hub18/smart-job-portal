import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast } from 'react-toastify';
import { Upload, FileText, CheckCircle } from 'lucide-react';
import Modal from "./ui/Modal";
import Button from "./ui/Button";

const ApplyModal = ({ jobId, onClose }) => {
  const [resume, setResume] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(false);
  const token = localStorage.getItem("token");
  const dropRef = useRef(null);

  useEffect(() => {
    // Prefill name/email from user if logged in
    try {
      const user = JSON.parse(localStorage.getItem('user')) || null;
      if (user) {
        setName(user.name || '');
        setEmail(user.email || '');
      }
    } catch (err) { }

    // check if already applied
    const checkApplied = async () => {
      if (!token) return;
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/jobs/${jobId}/applied`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setApplied(res.data.applied);
      } catch (err) {
        console.error(err);
      }
    };

    checkApplied();
  }, [jobId, token]);

  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const onDrop = (e) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    };
    const onDragOver = (e) => e.preventDefault();
    el.addEventListener('drop', onDrop);
    el.addEventListener('dragover', onDragOver);
    return () => {
      el.removeEventListener('drop', onDrop);
      el.removeEventListener('dragover', onDragOver);
    };
  }, [applied]); // Added dependency to re-attach if view changes, though typically static

  const handleFile = (file) => {
    // validate type and size
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
    if (!allowed.includes(file.type)) {
      setError('Only PDF or DOC/DOCX allowed');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('File must be <= 2MB');
      return;
    }
    setError('');
    setResume(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (applied) {
      setError('You have already applied to this job.');
      return;
    }

    if (!token) {
      setError('You must be signed in to apply.');
      return;
    }

    if (!resume) {
      setError('Please upload your resume.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', resume);

    try {
      setUploading(true);
      setProgress(0);

      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/jobs/${jobId}/apply`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setProgress(percent);
          }
        }
      );

      toast.success('Application submitted successfully');
      onClose(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Application failed');
      console.error(err);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <Modal isOpen={true} onClose={() => onClose(false)} title="Apply for Job">
      {applied ? (
        <div className="text-center py-6">
          <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h3 className="text-lg font-medium text-secondary-900">Application Submitted</h3>
          <p className="text-secondary-500 mt-2">You have already applied to this position.</p>
          <div className="mt-6">
            <Button onClick={() => onClose(false)}>Close</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Name</label>
            <input
              value={name}
              readOnly
              className="input-field bg-secondary-50 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Email</label>
            <input
              value={email}
              readOnly
              className="input-field bg-secondary-50 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Resume</label>
            <div
              ref={dropRef}
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${resume ? 'border-primary-500 bg-primary-50' : 'border-secondary-300 hover:border-primary-400 hover:bg-secondary-50'
                }`}
            >
              <div className="flex flex-col items-center gap-2">
                {resume ? (
                  <>
                    <FileText className="w-8 h-8 text-primary-500" />
                    <span className="text-sm font-medium text-primary-700">{resume.name}</span>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setResume(null); }}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-secondary-400" />
                    <span className="text-sm text-secondary-600">Drag & drop resume here, or</span>
                    <label className="text-sm font-medium text-primary-600 cursor-pointer hover:underline">
                      browse
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => handleFile(e.target.files[0])}
                      />
                    </label>
                  </>
                )}
              </div>
            </div>
            <p className="mt-1 text-xs text-secondary-500">Supported formats: PDF, DOC, DOCX (Max 2MB)</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
              {error}
            </div>
          )}

          {uploading && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-secondary-600">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => onClose(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploading}>
              {uploading ? 'Submitting...' : 'Submit Application'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default ApplyModal;
