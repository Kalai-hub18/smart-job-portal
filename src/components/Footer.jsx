import { Briefcase, Github, Twitter, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-secondary-200 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-2">
                        <Link to="/jobs" className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-primary-100 rounded-lg">
                                <Briefcase className="w-6 h-6 text-primary-600" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-primary-700 to-primary-500 bg-clip-text text-transparent">
                                SmartJob
                            </span>
                        </Link>
                        <p className="text-secondary-500 max-w-sm">
                            Connecting top talent with the world's best companies.
                            Find your dream job or the perfect candidate with our powered platform.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-bold text-secondary-900 mb-4">Platform</h3>
                        <ul className="space-y-3 text-sm text-secondary-600">
                            <li><Link to="/jobs" className="hover:text-primary-600 transition-colors">Browse Jobs</Link></li>
                            <li><Link to="/login" className="hover:text-primary-600 transition-colors">Sign In</Link></li>
                            <li><Link to="/register" className="hover:text-primary-600 transition-colors">Create Account</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-bold text-secondary-900 mb-4">Contact</h3>
                        <ul className="space-y-3 text-sm text-secondary-600">
                            <li className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                <span>support@smartjob.com</span>
                            </li>
                            <li className="flex gap-4 mt-4">
                                <a href="#" className="text-secondary-400 hover:text-primary-600 transition-colors"><Github className="w-5 h-5" /></a>
                                <a href="#" className="text-secondary-400 hover:text-primary-600 transition-colors"><Twitter className="w-5 h-5" /></a>
                                <a href="#" className="text-secondary-400 hover:text-primary-600 transition-colors"><Linkedin className="w-5 h-5" /></a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-secondary-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-secondary-500">
                    <p>&copy; {new Date().getFullYear()} SmartJob Portal. All rights reserved.</p>
                    <div className="flex gap-6">
                        <a href="#" className="hover:text-secondary-900">Privacy Policy</a>
                        <a href="#" className="hover:text-secondary-900">Terms of Service</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
