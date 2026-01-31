import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import ApplyModal from "../components/ApplyModal";
import JobCard from "../components/JobCard";
import { toast } from 'react-toastify';
import { Building2, MapPin, Calendar, Briefcase, Share2, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';
import Button from "../components/ui/Button";
import { Link } from "react-router-dom";

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showApply, setShowApply] = useState(false);
  const [applied, setApplied] = useState(false);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    fetchJob();
  }, [id]);

  useEffect(() => {
    const checkApplied = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/jobs/${id}/applied`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setApplied(data.applied);
      } catch (err) {
        console.error(err);
      }
    };

    checkApplied();
  }, [id]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/jobs/${id}`);
      setJob(res.data);

      try {
        const relatedRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/jobs/${id}/related`);
        setRelated(relatedRes.data?.data || []);
      } catch (e) {
        console.warn('Could not fetch related jobs', e);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('URL copied to clipboard');
    } catch (err) {
      toast.error('Could not copy URL');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-secondary-50">
      <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
    </div>
  );

  if (!job) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <h2 className="text-2xl font-bold text-secondary-900">Job not found</h2>
      <Link to="/jobs">
        <Button variant="outline" className="mt-4">Back to Jobs</Button>
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary-50 py-8 lg:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/jobs" className="inline-flex items-center text-sm text-secondary-500 hover:text-primary-600 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Jobs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header Card */}
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 sm:p-8">
              <div className="flex justify-between items-start gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">{job.title}</h1>
                <button onClick={handleShare} className="p-2 text-secondary-400 hover:bg-secondary-50 rounded-full transition-colors" title="Share Job">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-secondary-600">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-primary-500" />
                  <span className="font-medium">{job.company_name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-secondary-400" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-secondary-400" />
                  <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-secondary-100 px-2.5 py-1 rounded-md text-secondary-700">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{job.experience || 'Entry Level'}</span>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <Button
                  size="lg"
                  onClick={() => setShowApply(true)}
                  disabled={applied}
                  className={applied ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  {applied ? (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Applied
                    </>
                  ) : "Apply Now"}
                </Button>
                <Button variant="outline" size="lg" onClick={handleShare}>
                  Share Job
                </Button>
              </div>
            </div>

            {/* Description & Requirements */}
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-secondary-900 mb-4">Job Description</h2>
              <div className="prose prose-sm sm:prose-base text-secondary-600 max-w-none">
                <p className="whitespace-pre-line">{job.description || "No detailed description provided."}</p>
              </div>

              <div className="mt-8 border-t border-secondary-100 pt-8">
                <h3 className="text-lg font-bold text-secondary-900 mb-4">Requirements & Skills</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-secondary-900 uppercase tracking-wider mb-2">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {job.skills ? job.skills.split(',').map((skill, index) => (
                        <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-50 text-primary-700 border border-primary-100">
                          {skill.trim()}
                        </span>
                      )) : <span className="text-secondary-500">Not specified</span>}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-secondary-900 uppercase tracking-wider mb-1">Experience Level</h4>
                    <p className="text-secondary-600">{job.experience}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Company Info */}
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-bold text-secondary-900 mb-4">About the Company</h3>
              <div className="flex items-center gap-4 mb-4">
                {job.company_logo ? (
                  <img src={job.company_logo} alt={job.company_name} className="w-16 h-16 object-contain rounded-lg border border-secondary-100 bg-white" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xl">
                    {job.company_name?.charAt(0) || 'C'}
                  </div>
                )}
                <div>
                  <div className="font-bold text-secondary-900">{job.company_name}</div>
                  <a href="#" className="text-sm text-primary-600 hover:underline">View Profile</a>
                </div>
              </div>
              {job.company_website && (
                <a
                  href={job.company_website.startsWith('http') ? job.company_website : `https://${job.company_website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full text-center py-2 px-4 border border-secondary-200 rounded-lg text-sm font-medium text-secondary-700 hover:bg-secondary-50 transition-colors"
                >
                  Visit Website
                </a>
              )}
            </div>

            {/* Related Jobs */}
            {related?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-secondary-900 mb-4 px-1">Similar Jobs</h3>
                <div className="space-y-4">
                  {related.slice(0, 3).map(r => (
                    <div key={r.id} className="transform hover:-translate-y-1 transition-transform">
                      <JobCard job={r} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showApply && (
        <ApplyModal
          jobId={job.id}
          onClose={(didApply) => { setShowApply(false); if (didApply) setApplied(true); }}
        />
      )}
    </div>
  );
};

export default JobDetails;
