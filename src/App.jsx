import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SavedJobs from "./pages/SavedJobs";
import Applications from "./pages/Applications";
import RecruiterJobs from "./pages/RecruiterJobs";
import CandidateApplications from "./pages/CandidateApplications";
import TopNav from "./components/TopNav";
import Footer from "./components/Footer";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-secondary-50">
        <TopNav />
        <main className="flex-grow">
          <Routes>
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/jobs" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Job listings */}
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/saved-jobs" element={<SavedJobs />} />

            {/* Job details */}
            <Route path="/jobs/:id" element={<JobDetails />} />

            {/* Recruiter - applications */}
            <Route path="/recruiter/applications" element={<Applications />} />

            {/* Recruiter - jobs management */}
            <Route path="/recruiter/jobs" element={<RecruiterJobs />} />

            {/* Candidate - view own applications */}
            <Route path="/candidate/applications" element={<CandidateApplications />} />
          </Routes>
        </main>
        <Footer />
        <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar />
      </div>
    </BrowserRouter>
  );
}

export default App;
