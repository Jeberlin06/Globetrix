import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SubPageHero from '../components/SubPageHero';

const API_URL = `${import.meta.env.VITE_API_URL || 'https://globetrix.onrender.com'}/api`;

export default function Contact() {
  const { token, user, isAuthenticated } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    phone: '',
    message: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !token) return;
    setError('');

    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: user?.name,
          email: user?.email,
          phone: formData.phone,
          message: formData.message,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Could not send your message.');
      }
      setSubmitted(true);
      setFormData({ phone: '', message: '' });
    } catch (err) {
      setError(err.message || 'Something went wrong while sending your message.');
    }
  };

  return (
    <div>
      <SubPageHero
        title="Contact & Feedback"
        subtitle="Reach out to our travel specialists or share your feedback"
      />

      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact / Feedback Form */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 shadow-lg border border-gray-100">
            {!isAuthenticated ? (
              <div className="py-12 text-center space-y-4">
                <Lock className="w-12 h-12 text-[#65c0ba] mx-auto" />
                <h3 className="text-3xl font-serif text-gray-900">Sign In to Send Feedback</h3>
                <p className="text-gray-500 font-light max-w-md mx-auto">
                  Only logged-in members can send messages, inquiries, or trip feedback.
                </p>
                <Link
                  to="/login"
                  className="inline-block mt-2 bg-[#65c0ba] hover:bg-[#4ea8a2] text-white uppercase tracking-widest text-xs font-bold px-8 py-3.5 transition"
                >
                  Login / Sign Up
                </Link>
              </div>
            ) : submitted ? (
              <div className="py-12 text-center space-y-4">
                <h3 className="text-3xl font-serif text-[#65c0ba]">Feedback Sent!</h3>
                <p className="text-gray-500 font-light">
                  Thank you, <strong>{user?.name}</strong>. Our travel specialists will review your message shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs uppercase tracking-widest text-[#65c0ba] hover:underline font-bold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Name</label>
                    <input
                      type="text"
                      readOnly
                      value={user?.name || ''}
                      className="w-full border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full border border-gray-300 px-4 py-3 focus:border-[#65c0ba] outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-2">Email</label>
                  <input
                    type="email"
                    readOnly
                    value={user?.email || ''}
                    className="w-full border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-2">Write Message / Feedback</label>
                  <textarea
                    rows="5"
                    required
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full border border-gray-300 px-4 py-3 focus:border-[#65c0ba] outline-none transition"
                  ></textarea>
                </div>

                {error && <p className="text-red-600 text-xs">{error}</p>}

                <button
                  type="submit"
                  className="border-2 border-[#65c0ba] text-gray-900 hover:bg-[#65c0ba] hover:text-white uppercase tracking-widest text-xs font-bold px-8 py-4 transition cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-8 lg:pl-8">
            <div>
              <span className="block text-xs uppercase tracking-[0.2em] text-[#65c0ba] font-bold mb-2">
                Address:
              </span>
              <p className="text-2xl font-serif text-gray-900">
                98 West 21th Street, Suite 721 New York NY 10016
              </p>
            </div>
            <div>
              <span className="block text-xs uppercase tracking-[0.2em] text-[#65c0ba] font-bold mb-2">
                Phone:
              </span>
              <p className="text-2xl font-serif text-gray-900">(+1) 435 3533</p>
            </div>
            <div>
              <span className="block text-xs uppercase tracking-[0.2em] text-[#65c0ba] font-bold mb-2">
                Email:
              </span>
              <p className="text-2xl font-serif text-gray-900">info@yourdomain.com</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}