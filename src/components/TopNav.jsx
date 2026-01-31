import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Briefcase, LogOut, User, LayoutDashboard, Bookmark, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';

const TopNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const NavLink = ({ to, children, icon: Icon }) => (
    <Link
      to={to}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(to)
          ? 'bg-primary-50 text-primary-700'
          : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900'
        }`}
      onClick={() => setIsMobileMenuOpen(false)}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </Link>
  );

  return (
    <nav className="bg-white border-b border-secondary-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/jobs" className="flex items-center gap-2">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Briefcase className="w-6 h-6 text-primary-600" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-700 to-primary-500 bg-clip-text text-transparent">
                SmartJob
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {!user && (
              <>
                <NavLink to="/jobs" icon={Briefcase}>Jobs</NavLink>
                <div className="h-6 w-px bg-secondary-200 mx-2" />
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">Register</Button>
                </Link>
              </>
            )}

            {user && user.role === 'candidate' && (
              <>
                <NavLink to="/jobs" icon={Briefcase}>Find Jobs</NavLink>
                <NavLink to="/saved-jobs" icon={Bookmark}>Saved</NavLink>
                <NavLink to="/candidate/applications" icon={FileText}>Applications</NavLink>
                <div className="h-6 w-px bg-secondary-200 mx-2" />
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-secondary-600">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            )}

            {user && user.role === 'recruiter' && (
              <>
                <NavLink to="/recruiter/jobs" icon={LayoutDashboard}>Manage Jobs</NavLink>
                <NavLink to="/recruiter/applications" icon={User}>Candidates</NavLink>
                <div className="h-6 w-px bg-secondary-200 mx-2" />
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-secondary-600">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 focus:outline-none"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-secondary-200 bg-white"
          >
            <div className="px-4 pt-2 pb-6 space-y-1 shadow-lg">
              {!user && (
                <>
                  <NavLink to="/jobs" icon={Briefcase}>Jobs</NavLink>
                  <div className="border-t border-secondary-100 my-2" />
                  <NavLink to="/login">Login</NavLink>
                  <NavLink to="/register">Register</NavLink>
                </>
              )}

              {user && user.role === 'candidate' && (
                <>
                  <NavLink to="/jobs" icon={Briefcase}>Find Jobs</NavLink>
                  <NavLink to="/saved-jobs" icon={Bookmark}>Saved Jobs</NavLink>
                  <NavLink to="/candidate/applications" icon={FileText}>My Applications</NavLink>
                  <div className="border-t border-secondary-100 my-2" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              )}

              {user && user.role === 'recruiter' && (
                <>
                  <NavLink to="/recruiter/jobs" icon={LayoutDashboard}>Manage Jobs</NavLink>
                  <NavLink to="/recruiter/applications" icon={User}>Candidates</NavLink>
                  <div className="border-t border-secondary-100 my-2" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default TopNav;