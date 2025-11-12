import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Input from '../components/Input';
import Button from '../components/Button';
import { Mail, Lock, User as UserIcon, Calendar } from 'lucide-react';

const LoginPage = () => {
  const [loginType, setLoginType] = useState('admin'); // 'admin', 'teacher', 'student'
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rollNumber: '',
    dob: ''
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
      if (loginType === 'student') {
        const response = await api.post('/auth/student-login', {
          rollNumber: formData.rollNumber,
          dob: formData.dob
        });
        
        login(response.data.token, { ...response.data.student, role: 'student' });
        navigate('/student/dashboard');
      } else {
        const response = await api.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });
        
        login(response.data.token, response.data.user);
        
        if (response.data.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (response.data.user.role === 'teacher') {
          navigate('/teacher/scanner');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-block w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mb-4">
            <span className="text-white font-bold text-3xl">SE</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Smart Exam Hall</h1>
          <p className="text-gray-600">Seating & Verification System</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex space-x-2 mb-6">
            <button
              onClick={() => setLoginType('admin')}
              className={`flex-1 py-2 rounded-lg font-medium transition ${
                loginType === 'admin'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Admin
            </button>
            <button
              onClick={() => setLoginType('teacher')}
              className={`flex-1 py-2 rounded-lg font-medium transition ${
                loginType === 'teacher'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Teacher
            </button>
            <button
              onClick={() => setLoginType('student')}
              className={`flex-1 py-2 rounded-lg font-medium transition ${
                loginType === 'student'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Student
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {loginType === 'student' ? (
              <>
                <Input
                  label="Roll Number"
                  type="text"
                  name="rollNumber"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="Enter your roll number"
                  required
                  icon={UserIcon}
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
              </>
            ) : (
              <>
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  icon={Mail}
                />
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  icon={Lock}
                />
              </>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 mb-3">
              {loginType === 'student'
                ? 'Use your Roll Number and Date of Birth to login'
                : `Login as ${loginType === 'admin' ? 'Admin' : 'Teacher'} to access the system`}
            </p>
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link 
                to="/signup" 
                className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
              >
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
