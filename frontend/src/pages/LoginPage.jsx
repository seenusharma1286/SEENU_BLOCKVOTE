
import React, { useState } from 'react';

export default function LoginPage({ onNavigate, onLogin, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed. Please try again.');
      }

      // Pass the authenticated user and JWT token to App.jsx
      onLogin(data.user.role, data.user, data.access_token);

      if (data.user.verification_status === 'pending') {
        showToast(
          'Login successful! Your voter identity is pending admin approval.'
        );
      } else {
        showToast(`Welcome back, ${data.user.name}!`);
      }

      onNavigate('voter-portal');

    } catch (err) {
      setError(
        err.message || 'Unable to connect to the server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-[calc(100vh-140px)]">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-xl p-8 space-y-6 animate-scaleIn">

        {/* Top Icon & Title */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-700 to-indigo-500 text-white font-bold mx-auto flex items-center justify-center shadow-lg shadow-indigo-200 mb-3">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Student Voter Login
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Apex Institute of Technology • Student Election Portal
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Institutional Student Email
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Password
            </label>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-slate-500">
              Use your registered student account.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl font-bold transition shadow-md shadow-indigo-100 cursor-pointer disabled:cursor-not-allowed text-xs"
          >
            {loading ? 'Authenticating...' : 'Sign In →'}
          </button>
        </form>

        {/* Registration Link */}
        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          New student on campus?{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="text-indigo-600 font-bold hover:underline cursor-pointer"
          >
            Enroll Voter Identity
          </button>
        </div>

      </div>
    </div>
  );
}
