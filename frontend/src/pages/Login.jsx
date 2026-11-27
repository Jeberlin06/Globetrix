import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SubPageHero from '../components/SubPageHero';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setName('');
    setEmail('');
    setPassword('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = isRegister
        ? await register(name.trim(), email.trim(), password)
        : await login(email.trim(), password);

      if (loggedInUser?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <SubPageHero
        title={isRegister ? 'Create Globetrix Account' : 'Globetrix Member Login'}
        subtitle="Sign in to save trips, leave reviews, book tours, or access admin tools"
      />

      <div className="max-w-md mx-auto px-6 py-20">
        <div className="bg-gray-50 border border-gray-200 p-8 shadow-sm">
          {/* Mode Switcher */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              type="button"
              onClick={() => switchMode(false)}
              className={`flex-1 pb-3 text-xs uppercase tracking-widest font-bold cursor-pointer border-b-2 transition ${
                !isRegister
                  ? 'border-[#65c0ba] text-gray-900'
                  : 'border-transparent text-gray-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode(true)}
              className={`flex-1 pb-3 text-xs uppercase tracking-widest font-bold cursor-pointer border-b-2 transition ${
                isRegister
                  ? 'border-[#65c0ba] text-gray-900'
                  : 'border-transparent text-gray-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full border bg-white px-4 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border bg-white px-4 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border bg-white px-4 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
              />
            </div>

            {error && <p className="text-red-600 text-xs">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold py-3.5 transition cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : isRegister
                ? 'Create Account'
                : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}