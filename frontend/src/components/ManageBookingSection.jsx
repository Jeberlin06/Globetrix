import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, XCircle, Lock, Printer, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ETicketPortalView } from './TourPackagesSection';

const API_URL = `${import.meta.env.VITE_API_URL || 'https://globetrix.onrender.com'}/api`;

export default function ManageBookingSection() {
  const { token, isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ticketBooking, setTicketBooking] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setBookings([]);
      return;
    }

    setLoading(true);
    fetch(`${API_URL}/bookings/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error('Failed to load bookings:', err))
      .finally(() => setLoading(false));
  }, [isAuthenticated, token]);

  const handleCancelBooking = async (id) => {
    try {
      const res = await fetch(`${API_URL}/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, status: 'Cancelled' } : b))
        );
      }
    } catch (err) {
      console.error('Cancel failed:', err);
    }
  };

  return (
    <section id="manage-booking" className="py-20 lg:py-24 bg-[#fafafa] border-t border-gray-100">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-serif text-gray-900 mb-3">
            My Bookings
          </h2>
          <p className="text-gray-500 font-light text-sm sm:text-base">
            View your reservation status, print your Globetrix e-ticket, or cancel an upcoming trip.
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="bg-white border border-gray-200 p-8 text-center max-w-md mx-auto space-y-4">
            <Lock className="w-10 h-10 text-[#65c0ba] mx-auto" />
            <p className="text-sm text-gray-600">
              Please sign in to view or manage your personal bookings.
            </p>
            <Link
              to="/login"
              className="inline-block bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold px-6 py-3 transition"
            >
              Sign In
            </Link>
          </div>
        ) : loading ? (
          <p className="text-center text-gray-400 text-sm">Loading your reservations...</p>
        ) : bookings.length === 0 ? (
          <p className="text-center text-gray-400 text-sm">
            You do not have any bookings yet.
          </p>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="bg-white border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-xl font-serif text-gray-900">{b.packageTitle}</h3>
                    <span
                      className={`text-[11px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full ${
                        b.status === 'Cancelled'
                          ? 'bg-red-100 text-red-700'
                          : b.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-teal-100 text-teal-800'
                      }`}
                    >
                      {b.status || 'Confirmed'}
                    </span>
                  </div>
                  <div className="flex items-center gap-5 text-xs text-gray-500 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#65c0ba]" />
                      {b.travelDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#65c0ba]" />
                      {b.guests} Guests
                    </span>
                    <span className="font-semibold text-gray-800">Total: ${b.totalPrice}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setTicketBooking(b)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#4ea8a2] hover:underline font-semibold cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    E-Ticket
                  </button>

                  {b.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b._id)}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-red-600 hover:underline font-semibold cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel Trip
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {ticketBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto no-print"
          onClick={() => setTicketBooking(null)}
        >
          <div
            className="bg-white max-w-xl w-full p-6 rounded-2xl shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setTicketBooking(null)}
              aria-label="Close E-Ticket"
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <ETicketPortalView
              booking={ticketBooking}
              pkg={{ location: 'Globetrix Destination', duration: 'Custom / Standard Tour' }}
              onClose={() => setTicketBooking(null)}
            />
          </div>
        </div>
      )}
    </section>
  );
}