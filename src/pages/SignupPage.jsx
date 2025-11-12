import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Input from '../components/Input';
import Button from '../components/Button';
import { Mail, Lock, User as UserIcon, Calendar, Phone, BookOpen, GraduationCap } from 'lucide-react';

const SignupPage = () => {
  const [signupType, setSignupType] = useState('student'); // 'admin', 'teacher', 'student'
  const [formData, setFormData] = useState({
    // Common fields
    name: '',
    email: '',
    
    // Admin/Teacher fields
    password: '',
    confirmPassword: '',
    
    // Student fields
    rollNumber: '',
    dob: '',
    className: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (signupType === 'student') {
        // Student signup validation
        if (!formData.rollNumber || !formData.name || !formData.dob) {
          setError('Please fill in all required fields');
          setLoading(false);
          return;
        }

        const response = await api.post('/auth/student-signup', {
          rollNumber: formData.rollNumber,
          name: formData.name,
          dob: formData.dob,
          className: formData.className,
          email: formData.email,
          phone: formData.phone
        });
        
        login(response.data.token, { ...response.data.student, role: 'student' });
        navigate('/student/dashboard');
      } else {
        // Admin/Teacher signup validation
        if (!formData.email || !formData.password || !formData.name) {
          setError('Please fill in all required fields');
          setLoading(false);
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters long');
          setLoading(false);
          return;
        }

        const response = await api.post('/auth/register', {
          email: formData.email,
          password: formData.password,
          name: formData.name,
          role: signupType
        });
        
        login(response.data.token, response.data.user);
        
        if (response.data.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (response.data.user.role === 'teacher') {
          navigate('/teacher/scanner');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Account</h1>
          <p className="text-gray-600">Join Smart Exam Hall System</p>
        </div>

        {/* Signup Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
          {/* Role Selection Tabs */}
          <div className="flex space-x-2 mb-6 bg-gray-50 p-1 rounded-xl">
            <button
              onClick={() => setSignupType('student')}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                signupType === 'student'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Student
            </button>
            <button
              onClick={() => setSignupType('teacher')}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                signupType === 'teacher'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Teacher
            </button>
            <button
              onClick={() => setSignupType('admin')}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                signupType === 'admin'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Admin
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {signupType === 'student' ? (
              <>
                {/* Student Form Fields */}
                <Input
                  label="Full Name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  icon={UserIcon}
                />
                <Input
                  label="Roll Number"
                  type="text"
                  name="rollNumber"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="Enter your roll number"
                  required
                  icon={BookOpen}
                />
                <Input
                  label="Date of Birth"
                  type="text"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  placeholder="DD/MM/YYYY or DD-MM-YYYY"
                  required
                  icon={Calendar}
                />
                <Input
                  label="Class (Optional)"
                  type="text"
                  name="className"
                  value={formData.className}
                  onChange={handleChange}
                  placeholder="e.g., 10th A, 12th Science"
                  icon={GraduationCap}
                />
                <Input
                  label="Email (Optional)"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  icon={Mail}
                />
                <Input
                  label="Phone (Optional)"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Your phone number"
                  icon={Phone}
                />
              </>
            ) : (
              <>
                {/* Admin/Teacher Form Fields */}
                <Input
                  label="Full Name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  icon={UserIcon}
                />
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  required
                  icon={Mail}
                />
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  required
                  icon={Lock}
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  required
                  icon={Lock}
                />
              </>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Account...
                </span>
              ) : (
                `Sign Up as ${signupType.charAt(0).toUpperCase() + signupType.slice(1)}`
              )}
            </Button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link 
                to="/login" 
                className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
              >
                Login here
              </Link>
            </p>
          </div>

          {/* Info Text */}
          <div className="mt-4 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
            <p className="text-xs text-gray-600 text-center">
              {signupType === 'student'
                ? '🎓 Students can register with their roll number and date of birth'
                : `👨‍🏫 ${signupType.charAt(0).toUpperCase() + signupType.slice(1)}s need to provide email and password for secure access`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
