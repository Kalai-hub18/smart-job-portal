import { useEffect, useState } from 'react';
import { getMyApplications } from '../api/applications.api';
import { FileText, Calendar, Building2, Download, Loader2 } from 'lucide-react';
import Button from '../components/ui/Button';

const CandidateApplications = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user || user.role !== 'candidate') {
      // redirect to login if not candidate
      window.location.href = '/login';
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const res = await getMyApplications();
        setApps(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'accepted': return 'bg-green-100 text-green-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      case 'interview': return 'bg-purple-100 text-purple-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 pb-12">
      <div className="bg-white border-b border-secondary-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-bold text-secondary-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary-500" />
            My Applications
          </h1>
          <p className="mt-1 text-secondary-500">
            Track the status of your job applications.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
          </div>
        ) : apps.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-secondary-200">
            <div className="mx-auto h-16 w-16 bg-secondary-100 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-secondary-400" />
            </div>
            <h3 className="text-lg font-medium text-secondary-900">No applications yet</h3>
            <p className="text-secondary-500 max-w-sm mx-auto mt-2">
              You haven't applied to any jobs yet. Start searching to find your next opportunity.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {apps.map(a => (
              <div key={a.id} className="bg-white rounded-xl border border-secondary-200 p-5 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-secondary-900">{a.job_title}</h3>
                    <div className="flex items-center gap-4 text-sm text-secondary-600">
                      <div className="flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        <span>{a.company_name || 'Company'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>Applied {new Date(a.applied_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-start sm:self-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide ${getStatusColor(a.status)}`}>
                      {a.status}
                    </span>

                    {a.resume_url && (
                      <a
                        href={a.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-secondary-50 rounded-full transition-colors"
                        title="View Resume"
                      >
                        <Download className="w-5 h-5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateApplications;