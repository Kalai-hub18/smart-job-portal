import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { saveJob, unsaveJob } from "../api/jobs.api";
import { toast } from 'react-toastify';
import { Bookmark, MapPin, Building2, Calendar } from 'lucide-react';
import Button from "./ui/Button";

const JobCard = ({ job, savedIds = [], onSavedChange }) => {
  const skills = job.skills?.split(",") || [];
  const [saved, setSaved] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) {
      setSaved(savedIds.includes(job.id));
    } else {
      const savedLocal = JSON.parse(localStorage.getItem("saved_jobs")) || [];
      setSaved(savedLocal.includes(job.id));
    }
  }, [job.id, savedIds, token]);

  const handleSave = async (e) => {
    e.preventDefault(); // Prevent navigating if clicked
    if (!token) {
      const savedLocal = JSON.parse(localStorage.getItem("saved_jobs")) || [];
      let newSaved;
      if (savedLocal.includes(job.id)) {
        newSaved = savedLocal.filter((id) => id !== job.id);
        localStorage.setItem("saved_jobs", JSON.stringify(newSaved));
        setSaved(false);
        onSavedChange && onSavedChange(job.id, false);
      } else {
        newSaved = [...savedLocal, job.id];
        localStorage.setItem("saved_jobs", JSON.stringify(newSaved));
        setSaved(true);
        onSavedChange && onSavedChange(job.id, true);
      }
      return;
    }

    try {
      if (!saved) {
        await saveJob(job.id, token);
        setSaved(true);
        onSavedChange && onSavedChange(job.id, true);
        toast.success('Job saved');
      } else {
        await unsaveJob(job.id, token);
        setSaved(false);
        onSavedChange && onSavedChange(job.id, false);
        toast.info('Job removed');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Could not update saved job");
    }
  };

  return (
    <Link
      to={`/jobs/${job.id}`}
      className="block group bg-white rounded-xl border border-secondary-200 p-5 hover:shadow-lg hover:border-primary-200 transition-all duration-200"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-secondary-900 group-hover:text-primary-600 transition-colors">
            {job.title}
          </h3>
          <div className="flex items-center gap-2 text-secondary-600 text-sm">
            <Building2 className="w-4 h-4" />
            <span className="font-medium">{job.company_name}</span>
          </div>
          <div className="flex items-center gap-4 text-secondary-500 text-sm mt-2">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {job.location}
            </div>
            {job.job_type && (
              <div className="flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5" /> {/* Assuming Briefcase is imported if needed, otherwise rely on text */}
                {job.job_type}
              </div>
            )}
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Posted recently
            </div>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={handleSave}
          className={`shrink-0 ${saved ? 'text-yellow-500 hover:text-yellow-600' : 'text-secondary-400 hover:text-primary-600'}`}
        >
          <Bookmark className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {skills.slice(0, 4).map((skill, index) => (
          <span
            key={index}
            className="px-2.5 py-1 bg-secondary-50 text-secondary-600 rounded-md text-xs font-medium border border-secondary-100 group-hover:border-primary-100 group-hover:bg-primary-50/50 transition-colors"
          >
            {skill.trim()}
          </span>
        ))}
        {skills.length > 4 && (
          <span className="px-2.5 py-1 text-secondary-400 text-xs font-medium">
            +{skills.length - 4} more
          </span>
        )}
      </div>
    </Link>
  );
};

export default JobCard;
