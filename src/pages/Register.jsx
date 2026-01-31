import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../api/auth.api";
import { Briefcase, User, Mail, Lock, ArrowRight, Loader2, Building2 } from 'lucide-react';
import Button from "../components/ui/Button";

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name || !email || password.length < 6) {
      setError("Please provide a name, email and a password with at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password, role);
      setSuccess("Registration successful. Redirecting to sign in...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-secondary-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-secondary-100">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-primary-100 rounded-xl flex items-center justify-center mb-4">
            <Briefcase className="h-6 w-6 text-primary-600" />
          </div>
          <h2 className="text-3xl font-bold text-secondary-900">Create Account</h2>
          <p className="mt-2 text-sm text-secondary-600">
            Join thousands of professionals finding their dream jobs
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-secondary-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-secondary-400" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field pl-10"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-secondary-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-secondary-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-secondary-700 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-secondary-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10"
                  placeholder="Min. 6 characters"
                />
              </div>
            </div>

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-secondary-700 mb-1">
                I am a...
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div
                  onClick={() => setRole('candidate')}
                  className={`cursor-pointer rounded-lg border-2 p-4 flex flex-col items-center justify-center transition-all ${role === 'candidate'
                      ? 'border-primary-500 bg-primary-50/50 text-primary-700'
                      : 'border-secondary-100 bg-white text-secondary-500 hover:border-secondary-200'
                    }`}
                >
                  <User className={`h-6 w-6 mb-2 ${role === 'candidate' ? 'text-primary-500' : 'text-secondary-400'}`} />
                  <span className="text-sm font-medium">Job Seeker</span>
                </div>
                <div
                  onClick={() => setRole('recruiter')}
                  className={`cursor-pointer rounded-lg border-2 p-4 flex flex-col items-center justify-center transition-all ${role === 'recruiter'
                      ? 'border-primary-500 bg-primary-50/50 text-primary-700'
                      : 'border-secondary-100 bg-white text-secondary-500 hover:border-secondary-200'
                    }`}
                >
                  <Building2 className={`h-6 w-6 mb-2 ${role === 'recruiter' ? 'text-primary-500' : 'text-secondary-400'}`} />
                  <span className="text-sm font-medium">Recruiter</span>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-100 animate-in fade-in slide-in-from-top-2">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700 border border-green-100 animate-in fade-in slide-in-from-top-2">
              {success}
            </div>
          )}

          <Button
            type="submit"
            className="w-full flex justify-center py-2.5"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>

          <div className="text-center text-sm">
            <span className="text-secondary-600">Already have an account? </span>
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
