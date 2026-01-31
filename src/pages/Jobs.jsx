import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { fetchJobs, fetchLocations, fetchSkills } from "../api/jobs.api";
import JobCard from "../components/JobCard";
import Pagination from "../components/Pagination";
import { Search, MapPin, Filter, Briefcase } from 'lucide-react';
import Button from "../components/ui/Button";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const [skillsOptions, setSkillsOptions] = useState([]);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [skills, setSkills] = useState([]);
  const [sortBy, setSortBy] = useState("created_at");

  const [savedIds, setSavedIds] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const limit = 9; // Increased limit for grid
  const navigate = useNavigate();
  const debounceRef = useRef(null);

  useEffect(() => {
    loadFilters();
  }, []);

  // if recruiter visits /jobs, redirect to recruiter dashboard
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user && user.role === 'recruiter') {
      navigate('/recruiter/jobs');
    }
  }, []);

  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      loadJobs(1);
    }, 450);

    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, location, skills]);

  const loadFilters = async () => {
    try {
      const locs = await fetchLocations();
      const sks = await fetchSkills();
      setLocations(locs);
      setSkillsOptions(sks);

      const token = localStorage.getItem('token');
      if (token) {
        const { fetchSavedJobs } = await import("../api/jobs.api");
        const saved = await fetchSavedJobs(token);
        setSavedIds(saved.map((j) => j.id));
      } else {
        const savedLocal = JSON.parse(localStorage.getItem('saved_jobs')) || [];
        setSavedIds(savedLocal);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavedChange = (jobId, isSaved) => {
    setSavedIds((prev) => {
      if (isSaved) return Array.from(new Set([...prev, jobId]));
      return prev.filter((id) => id !== jobId);
    });
  };

  const loadJobs = async (p = page) => {
    setLoading(true);
    try {
      const filters = {
        title: search || undefined,
        location: location || undefined,
        skills: skills.length ? skills.join(",") : undefined,
        sortBy,
        order: sortBy === "created_at" ? "DESC" : "ASC",
      };

      const res = await fetchJobs(p, limit, filters);
      setJobs(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      console.error(err);
      setJobs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50 pb-12">
      {/* Hero Search Section */}
      <div className="bg-white border-b border-secondary-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
              Find Your Dream Job
            </h1>
            <p className="text-secondary-600 text-lg">
              Browse thousands of job openings from top companies.
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-white p-4 rounded-xl shadow-lg border border-secondary-100 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-secondary-400" />
              </div>
              <input
                placeholder="Job title, keywords, or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-10 border-0 bg-secondary-50 focus:ring-0 rounded-lg h-12"
              />
            </div>

            <div className="md:w-1/3 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-secondary-400" />
              </div>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field pl-10 border-0 bg-secondary-50 focus:ring-0 rounded-lg h-12 appearance-none"
              >
                <option value="">All Locations</option>
                {locations.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <Button size="lg" className="h-12 px-8" onClick={() => loadJobs(1)}>
              Search
            </Button>
          </div>

          <div className="max-w-4xl mx-auto mt-4 px-2 flex flex-wrap gap-4 justify-center md:justify-between items-center text-sm">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowFilters(!showFilters)} className="text-secondary-600">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
              {/* Could add active filter tags here */}
            </div>

            <div className="flex items-center gap-2 text-secondary-600">
              <span>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-medium focus:outline-none cursor-pointer"
              >
                <option value="created_at">Newest</option>
                <option value="title">Title</option>
                <option value="company_name">Company</option>
              </select>
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="max-w-4xl mx-auto mt-4 p-4 bg-white rounded-lg border border-secondary-100 shadow-sm animate-in fade-in slide-in-from-top-2">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Skills</label>
              <div className="flex flex-wrap gap-2">
                {skillsOptions.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setSkills(prev => prev.includes(s) ? prev.filter(sk => sk !== s) : [...prev, s]);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${skills.includes(s)
                        ? 'bg-primary-100 text-primary-700 border-primary-200'
                        : 'bg-white text-secondary-600 border-secondary-200 hover:border-secondary-300'
                      }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-secondary-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary-500" />
            Job Listings
            <span className="text-secondary-400 font-normal text-base ml-2">({total})</span>
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-48 bg-white rounded-xl border border-secondary-200 animate-pulse">
                <div className="h-6 w-1/2 bg-secondary-100 rounded m-5"></div>
                <div className="h-4 w-1/3 bg-secondary-100 rounded mx-5"></div>
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-secondary-200">
            <div className="mx-auto h-16 w-16 bg-secondary-100 rounded-full flex items-center justify-center mb-4">
              <Search className="h-8 w-8 text-secondary-400" />
            </div>
            <h3 className="text-lg font-medium text-secondary-900">No jobs found</h3>
            <p className="text-secondary-500 max-w-sm mx-auto mt-2">
              We couldn't find any jobs matching your search. Try adjusting your filters.
            </p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => { setSearch(''); setLocation(''); setSkills([]); }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} savedIds={savedIds} onSavedChange={handleSavedChange} />
            ))}
          </div>
        )}

        <div className="mt-8">
          <Pagination
            page={page}
            total={total}
            limit={limit}
            onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); loadJobs(p); }}
          />
        </div>
      </div>
    </div>
  );
};

export default Jobs;
