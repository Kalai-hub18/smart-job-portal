import { useEffect, useState } from 'react';
import { fetchSavedJobs, fetchJobs } from '../api/jobs.api';
import JobCard from '../components/JobCard';
import { Bookmark, Loader2 } from 'lucide-react';
import Button from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';

const SavedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadSaved();
  }, []);

  const loadSaved = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        const ids = JSON.parse(localStorage.getItem('saved_jobs')) || [];
        if (ids.length === 0) {
          setJobs([]);
          return;
        }
        const res = await fetchJobs(1, 100, { ids: ids.join(',') });
        setJobs(res.data || []);
      } else {
        const data = await fetchSavedJobs(token);
        setJobs(data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSavedChange = (jobId, isSaved) => {
    if (!isSaved) {
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 pb-12">
      <div className="bg-white border-b border-secondary-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold text-secondary-900 flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-primary-500" />
            Saved Jobs
          </h1>
          <p className="mt-1 text-secondary-500">
            Manage your bookmarked job opportunities.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-secondary-200 shadow-sm">
            <div className="mx-auto h-16 w-16 bg-secondary-100 rounded-full flex items-center justify-center mb-4">
              <Bookmark className="h-8 w-8 text-secondary-400" />
            </div>
            <h3 className="text-lg font-medium text-secondary-900">No saved jobs</h3>
            <p className="text-secondary-500 max-w-sm mx-auto mt-2 mb-6">
              You haven't saved any jobs yet. Browse jobs to find opportunities you like.
            </p>
            <Button onClick={() => navigate('/jobs')}>
              Browse Jobs
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                savedIds={jobs.map(j => j.id)}
                onSavedChange={handleSavedChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedJobs;
