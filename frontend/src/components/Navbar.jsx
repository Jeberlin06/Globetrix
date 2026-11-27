import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import globetrixLogo from '../assets/globetrix-logo.jpg';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm py-3 text-gray-900'
            : 'bg-gradient-to-b from-black/55 to-transparent py-5 text-white'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <span className="h-10 w-10 rounded-full overflow-hidden ring-2 ring-[#65c0ba]/70 bg-white shrink-0 shadow-sm">
              <img
                src={globetrixLogo}
                alt="Globetrix"
                className="h-full w-full object-cover"
              />
            </span>
            <span
              className={`font-serif text-xl sm:text-2xl tracking-wide transition ${
                scrolled ? 'text-gray-900' : 'text-white drop-shadow'
              }`}
            >
              Globetrix
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open menu"
            className={`p-2 rounded transition cursor-pointer ${
              scrolled ? 'text-gray-800 hover:bg-gray-100' : 'text-white hover:bg-white/15'
            }`}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Full-Screen Navigation Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-[#16222a]/98 text-white flex flex-col justify-between p-8 sm:p-14">
          <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-3"
            >
              <span className="h-10 w-10 rounded-full overflow-hidden ring-2 ring-[#65c0ba] bg-white shrink-0">
                <img
                  src={globetrixLogo}
                  alt="Globetrix"
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="font-serif text-2xl tracking-wide text-white">Globetrix</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close menu"
              className="p-2 text-gray-300 hover:text-white cursor-pointer"
            >
              <X className="w-7 h-7" />
            </button>
          </div>

          <nav className="max-w-6xl w-full mx-auto flex flex-col gap-5 text-3xl sm:text-5xl font-serif">
            <Link to="/" onClick={() => setIsOpen(false)} className="hover:text-[#65c0ba] transition w-fit">
              Home
            </Link>
            <Link to="/hotels" onClick={() => setIsOpen(false)} className="hover:text-[#65c0ba] transition w-fit">
              Hotels &amp; Tours
            </Link>
            <Link to="/about" onClick={() => setIsOpen(false)} className="hover:text-[#65c0ba] transition w-fit">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setIsOpen(false)} className="hover:text-[#65c0ba] transition w-fit">
              Contact
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" onClick={() => setIsOpen(false)} className="hover:text-[#65c0ba] transition w-fit">
                Admin Dashboard
              </Link>
            )}
          </nav>

          <div className="max-w-6xl w-full mx-auto flex items-center justify-between flex-wrap gap-4 border-t border-white/15 pt-6 text-sm text-gray-300">
            {isAuthenticated ? (
              <>
                <span>
                  Signed in as <strong className="text-white">{user?.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="text-xs uppercase tracking-widest border border-white/30 px-4 py-2 hover:bg-white hover:text-gray-900 transition cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold px-6 py-3 transition"
              >
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}