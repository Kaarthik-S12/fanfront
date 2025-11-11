import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NavBarHome from '../Components/NavBarHome';

function Signup() {
  const navigate = useNavigate();

  // State hooks
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Handle Signup Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Frontend validation
    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('All fields are required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const response = await fetch('http://localhost:8080/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Signup failed. Email may already exist.');
      }

      setSuccess('Signup successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message || 'Signup failed');
    }
  };

  return (
    <>
      <NavBarHome />

      <div className="flex min-h-screen pt-7 bg-gradient-to-br from-white via-blue-50 to-blue-100">
        {/* Left Side */}
        <div className="w-1/2 relative hidden lg:block overflow-hidden rounded-r-3xl shadow-xl">
          <img
            src="https://img.freepik.com/premium-photo/blue-graphic-doctor-with-stethoscope-his-neck_131346-6616.jpg"
            alt="Visual"
            className="w-full h-full object-cover scale-105 hover:scale-110 transition-transform duration-1000 ease-in-out"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center px-8">
            <h2 className="text-white text-4xl md:text-5xl font-extrabold italic text-center leading-snug tracking-tight drop-shadow-lg animate-fade-in-up">
              “Even the keenest eye falters when mist rises, hiding truths in its quiet, elusive embrace.”
            </h2>
          </div>
        </div>

        {/* Right Side - Signup Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-8 md:px-14 pt-0">
          <div className="bg-white rounded-3xl shadow-2xl p-10 sm:p-12 w-full max-w-md border border-blue-100 animate-fade-in-down">
            <h2 className="text-4xl font-bold text-center text-blue-700 mb-6">
              Create Account
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                  required
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                  required
                />
              </div>

              {/* Display Error or Success */}
              {error && (
                <p className="text-red-500 text-center text-sm font-semibold">{error}</p>
              )}
              {success && (
                <p className="text-green-600 text-center text-sm font-semibold">{success}</p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold py-3 rounded-lg shadow-md transition-transform transform hover:scale-[1.02]"
              >
                Sign Up
              </button>
            </form>

            {/* Footer */}
            <p className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-blue-600 hover:underline font-semibold"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Signup;
