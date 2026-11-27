import { useState } from 'react';
import { Link } from 'react-router-dom';
import globetrixLogo from '../assets/globetrix-logo.jpg';

const API_URL = `${import.meta.env.VITE_API_URL || 'https://globetrix.onrender.com'}/api`;

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) return;

    try {
      const res = await fetch(`${API_URL}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Subscription failed.');
      }
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      setError(err.message || 'Could not subscribe right now.');
    }
  };

  return (
    <footer className="bg-[#16222a] text-gray-300 pt-20 pb-12 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="h-10 w-10 rounded-full overflow-hidden ring-2 ring-[#65c0ba] bg-white shrink-0">
                <img
                  src={globetrixLogo}
                  alt="Globetrix"
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="font-serif text-2xl tracking-wide text-white">Globetrix</span>
            </Link>
            <p className="text-sm text-gray-400 font-light leading-relaxed">
              Curated luxury stays, guided expeditions, custom itineraries, and seamless trip planning across the globe.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#65c0ba] font-bold mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/hotels" className="hover:text-white transition">
                  Hotels & Tours
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact & Feedback
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#65c0ba] font-bold mb-4">
              Contact Info
            </h3>
            <div className="space-y-3 text-sm text-gray-400 font-light">
              <p>98 West 21th Street, Suite 721, New York NY 10016</p>
              <p>(+1) 435 3533</p>
              <p>info@globetrix.com</p>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#65c0ba] font-bold mb-4">
              Newsletter
            </h3>
            <p className="text-sm text-gray-400 font-light mb-4">
              Sign up for seasonal offers, new destinations, and promo codes.
            </p>

            {subscribed ? (
              <p className="text-xs text-[#7be0d8] font-medium py-2">
                Thanks for subscribing to Globetrix updates!
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-white/10 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-gray-400 outline-none focus:border-[#65c0ba] transition"
                />
                {error && <p className="text-red-400 text-xs">{error}</p>}
                <button
                  type="submit"
                  className="w-full bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold py-2.5 transition cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            Copyright © {new Date().getFullYear()} Globetrix Travel. All rights reserved.
          </p>
          <p>Crafted with care for modern travelers.</p>
        </div>
      </div>
    </footer>
  );
}