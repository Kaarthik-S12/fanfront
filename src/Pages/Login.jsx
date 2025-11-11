import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NavBarHome from '../Components/NavBarHome';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

   try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log("Response data:", data); // 👈 Check what backend actually sends

      if (!response.ok) {
        setError(data.error || 'Invalid credentials');
        return;
      }

      // ✅ Store token & email safely
      if (data.token && data.email) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('email', data.email);
        console.log("Stored email:", data.email); // 👈 Verify in console
        navigate('/dashboard');
      } else {
        setError('Login failed: Missing token or email.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error(err);
    }
  };

  return (
    <>
      <NavBarHome />

      <div className="flex min-h-screen pt-9 bg-gradient-to-br from-white via-blue-50 to-blue-100">
        {/* Left Section */}
        <div className="w-1/2 relative hidden lg:block overflow-hidden rounded-r-3xl shadow-xl">
          <img
            src="https://t4.ftcdn.net/jpg/06/39/15/89/240_F_639158967_FLe0lRsNVlc9ID6eera5xRb712RPBOfl.jpg"
            alt="Charity Visual"
            className="w-full h-full object-cover scale-105 hover:scale-110 transition-transform duration-1000 ease-in-out"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center px-8">
            <h2 className="text-white text-4xl md:text-5xl font-extrabold italic text-center leading-snug tracking-tight">
              “Fog drapes a gentle veil over the world, blurring the eyes’ view and softening every edge.”
            </h2>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-8 md:px-14">
          <div className="bg-white rounded-3xl shadow-2xl p-10 sm:p-12 w-full max-w-md border border-blue-100">
            <h2 className="text-4xl font-bold text-center text-blue-700 mb-6">Welcome Back</h2>
            <p className="text-center text-gray-500 mb-8 text-sm">Please enter your details to sign in.</p>

            {error && (
              <p className="text-red-500 text-center font-medium mb-4">{error}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold py-3 rounded-lg shadow-md transition-transform transform hover:scale-[1.02]"
              >
                Sign In
              </button>
            </form>

            {/* Footer */}
            <p className="mt-6 text-center text-sm text-gray-600">
              Don’t have an account?{' '}
              <Link to="/signup" className="text-blue-600 hover:underline font-semibold">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
