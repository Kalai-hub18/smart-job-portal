import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createJob, fetchRecruiterJobs, deleteJob } from '../api/jobs.api';
import { toast } from 'react-toastify';
import { LayoutDashboard, Plus, Trash2, MapPin, Briefcase, Calendar, Loader2 } from 'lucide-react';
import Button from '../components/ui/Button';

const RecruiterJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [page, setPage] = useState(1);
  const [isCreating, setIsCreating] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user || user.role !== 'recruiter') {
      navigate('/login');
      return;
    }
    loadJobs();
  }, [page]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await fetchRecruiterJobs(page, 10);
      setJobs(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Could not load your jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createJob({ title, description, location, skills, experience, company_name: companyName });
      toast.success('Job created');
      setTitle(''); setDescription(''); setLocation(''); setSkills(''); setExperience(''); setCompanyName('');
      setIsCreating(false);
      loadJobs();
    } catch (err) {
      console.error(err);
      toast.error('Could not create job');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this job?')) return;
    try {
      await deleteJob(id);
      toast.success('Deleted');
      loadJobs();
    } catch (err) {
      console.error(err);
      toast.error('Could not delete job');
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 pb-12">
      <div className="bg-white border-b border-secondary-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 flex items-center gap-2">
                <LayoutDashboard className="w-6 h-6 text-primary-500" />
                Manage Jobs
              </h1>
              <p className="mt-1 text-secondary-500">
                Create and manage your job postings.
              </p>
            </div>
            <Button onClick={() => setIsCreating(!isCreating)}>
              <Plus className="w-5 h-5 mr-2" />
              {isCreating ? 'Cancel' : 'Post New Job'}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Create Job Form */}
        {isCreating && (
          <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-secondary-200 p-6 animate-in fade-in slide-in-from-top-4">
            <h2 className="text-lg font-bold text-secondary-900 mb-4">Post a New Job</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Job Title</label>
                  <input className="input-field" placeholder="e.g. Senior Frontend Developer" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Company Name</label>
                  <input className="input-field" placeholder="Your Company" value={companyName} onChange={e => setCompanyName(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Location</label>
                  <input className="input-field" placeholder="e.g. Remote, New York" value={location} onChange={e => setLocation(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Experience</label>
                  <input className="input-field" placeholder="e.g. 3-5 Years" value={experience} onChange={e => setExperience(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Skills (comma separated)</label>
                <input className="input-field" placeholder="React, Node.js, Tailwind CSS" value={skills} onChange={e => setSkills(e.target.value)} />
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Description</label>
                <textarea className="input-field h-32 py-2" placeholder="Job details..." value={description} onChange={e => setDescription(e.target.value)} required />
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
                <Button type="submit">Publish Job</Button>
              </div>
            </form>
          </div>
        )}

        {/* Job List */}
        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-secondary-200">
              <p className="text-secondary-500">You haven't posted any jobs yet.</p>
            </div>
          ) : (
            jobs.map(j => (
              <div key={j.id} className="bg-white rounded-xl border border-secondary-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition-shadow">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-secondary-900">{j.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-secondary-600">
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      <span>{j.company_name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{j.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(j.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {j.skills && j.skills.split(',').slice(0, 3).map((s, i) => (
                      <span key={i} className="px-2 py-0.5 bg-secondary-100 text-secondary-600 rounded text-xs font-medium">
                        {s.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="danger" size="sm" onClick={() => handleDelete(j.id)} className="bg-red-50 text-red-600 hover:bg-red-100 border-red-100">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}

          <div className="flex justify-center gap-4 mt-6">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</Button>
            <Button variant="secondary" size="sm" onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterJobs;
