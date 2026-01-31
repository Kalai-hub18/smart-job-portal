import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApplications, exportApplications, updateApplicationStatus } from '../api/applications.api';
import ResumeModal from '../components/ResumeModal';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Users, Filter, Download, FileSpreadsheet, Loader2, Eye } from 'lucide-react';
import Button from '../components/ui/Button';

const Applications = () => {
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('applied_at');
  const [order, setOrder] = useState('DESC');
  const [resumeApp, setResumeApp] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user || user.role !== 'recruiter') {
      navigate('/login');
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [page, limit, sortBy, order]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getApplications({ page, limit, sortBy, order, ...filters });
      setData(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error(err);
      toast.error('Could not load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilter = () => {
    setPage(1);
    fetchData();
  };

  const handleExportCSV = async () => {
    try {
      const res = await exportApplications(filters);
      const rows = res.data || [];
      if (!rows.length) return toast.info('No data to export');

      const headers = ['Name', 'Email', 'Job Title', 'Status', 'Applied Date', 'Resume URL'];
      const csv = [headers.join(',')];
      rows.forEach(r => {
        const line = [r.candidate_name, r.email, r.job_title, r.status, new Date(r.applied_at).toISOString(), r.resume_url].map(v => `"${String(v || '')}"`).join(',');
        csv.push(line);
      });

      const blob = new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `applications_export_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

    } catch (err) {
      console.error(err);
      toast.error('Export failed');
    }
  };

  const handleExportExcel = async () => {
    try {
      const res = await exportApplications(filters);
      const rows = res.data || [];
      if (!rows.length) return toast.info('No data to export');

      const wsData = rows.map(r => ({
        Name: r.candidate_name,
        Email: r.email,
        Job: r.job_title,
        Status: r.status,
        Applied: new Date(r.applied_at).toLocaleString(),
        Resume: r.resume_url,
      }));

      const ws = XLSX.utils.json_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Applications');
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: 'application/octet-stream' });
      saveAs(blob, `applications_export_${Date.now()}.xlsx`);
    } catch (err) {
      console.error(err);
      toast.error('Excel export failed');
    }
  };

  const handleChangeStatus = async (id, newStatus) => {
    try {
      await updateApplicationStatus(id, newStatus);
      toast.success('Status updated');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Could not update status');
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 pb-12">
      <div className="bg-white border-b border-secondary-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 flex items-center gap-2">
                <Users className="w-6 h-6 text-primary-500" />
                Candidate Applications
              </h1>
              <p className="mt-1 text-secondary-500">
                Review and manage candidate applications.
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCSV}>
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportExcel}>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Excel
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-wrap gap-3 items-center bg-secondary-50 p-4 rounded-lg border border-secondary-100">
            <input
              className="input-field py-1.5 text-sm w-40"
              placeholder="Candidate name"
              onChange={(e) => setFilters({ ...filters, candidate: e.target.value })}
            />
            <input
              className="input-field py-1.5 text-sm w-40"
              placeholder="Email"
              onChange={(e) => setFilters({ ...filters, candidateEmail: e.target.value })}
            />
            <input
              className="input-field py-1.5 text-sm w-40"
              placeholder="Job title"
              onChange={(e) => setFilters({ ...filters, jobTitle: e.target.value })}
            />
            <select
              className="input-field py-1.5 text-sm w-40"
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              defaultValue=""
            >
              <option value="">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Rejected">Rejected</option>
              <option value="Interview">Interview</option>
            </select>

            <Button size="sm" onClick={handleApplyFilter}>
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setFilters({}); setPage(1); fetchData(); }}>
              Clear
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-secondary-50 text-secondary-600 font-medium border-b border-secondary-200">
                <tr>
                  <th className="px-6 py-4 cursor-pointer hover:bg-secondary-100" onClick={() => { setSortBy('candidate_name'); setOrder(order === 'ASC' ? 'DESC' : 'ASC'); }}>Candidate</th>
                  <th className="px-6 py-4 cursor-pointer hover:bg-secondary-100" onClick={() => { setSortBy('job_title'); setOrder(order === 'ASC' ? 'DESC' : 'ASC'); }}>Job Role</th>
                  <th className="px-6 py-4 cursor-pointer hover:bg-secondary-100" onClick={() => { setSortBy('applied_at'); setOrder(order === 'ASC' ? 'DESC' : 'ASC'); }}>Date Applied</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <Loader2 className="h-8 w-8 text-primary-500 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-secondary-500">
                      No applications found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  data.map(app => (
                    <tr key={app.id} className="hover:bg-secondary-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-secondary-900">{app.candidate_name}</div>
                        <div className="text-secondary-500 text-xs">{app.email}</div>
                      </td>
                      <td className="px-6 py-4 text-secondary-700">{app.job_title}</td>
                      <td className="px-6 py-4 text-secondary-500">{new Date(app.applied_at).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <select
                          value={app.status}
                          onChange={(e) => handleChangeStatus(app.id, e.target.value)}
                          className="px-2 py-1 rounded text-xs font-medium bg-white border border-secondary-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none cursor-pointer"
                        >
                          <option value="Applied">Applied</option>
                          <option value="Shortlisted">Shortlisted</option>
                          {/* <option value="Interview">Interview</option> */}
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => setResumeApp(app.id)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View Resume
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-secondary-200 flex items-center justify-between">
            <span className="text-sm text-secondary-500">
              Page {page} of {Math.max(1, Math.ceil(total / limit))}
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</Button>
              <Button variant="secondary" size="sm" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          </div>
        </div>
      </div>

      {resumeApp && <ResumeModal applicationId={resumeApp} onClose={() => setResumeApp(null)} />}
    </div>
  );
};

export default Applications;
