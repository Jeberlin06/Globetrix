import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import globetrixLogo from '../assets/globetrix-logo.jpg';
import {
  MapPin,
  Clock,
  X,
  CheckCircle,
  Search,
  SlidersHorizontal,
  Star,
  MessageSquarePlus,
  Heart,
  Tag,
  Printer,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_URL = `${import.meta.env.VITE_API_URL || 'https://globetrix.onrender.com'}/api`;

export function ETicketPortalView({ booking, pkg, onClose }) {
  const [portalEl] = useState(() => {
    const el = document.createElement('div');
    el.id = 'globetrix-eticket-portal';
    return el;
  });

  useEffect(() => {
    document.body.appendChild(portalEl);
    return () => {
      if (portalEl.parentNode) {
        portalEl.parentNode.removeChild(portalEl);
      }
    };
  }, [portalEl]);

  const ticketContent = (
    <div className="space-y-4">
      <div
        id="globetrix-eticket-print"
        className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-lg max-w-xl mx-auto"
      >
        {/* Top Boarding Pass Banner */}
        <div className="bg-gradient-to-r from-[#16222a] via-[#1f3a3d] to-[#2b5856] text-white px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={globetrixLogo}
              alt="Globetrix Travel"
              className="h-11 w-auto object-contain bg-white px-2 py-1 rounded-md shrink-0"
            />
            <div>
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#7be0d8] font-bold block">
                Electronic Travel Pass
              </span>
              <h3 className="text-xl font-serif tracking-wide mt-0.5">Globetrix</h3>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] uppercase tracking-widest font-bold px-2.5 py-0.5 rounded-full">
              {booking.status || 'Confirmed'}
            </span>
            <p className="text-xs font-mono text-teal-100 mt-1.5">
              #{booking._id?.slice(-8).toUpperCase() || 'GTX-2026'}
            </p>
          </div>
        </div>

        <div className="px-6 py-2.5 bg-teal-50/70 border-b border-teal-100 text-[11px] text-teal-900 flex items-center justify-between gap-2">
          <span>
            {booking.emailSent
              ? `PDF E-Ticket emailed to ${booking.email}`
              : `Booking saved. Configure SMTP in .env to auto-email PDF to ${booking.email}`}
          </span>
        </div>


        {/* Package & Destination */}
        <div className="px-6 py-4 bg-[#f3fbfa] border-b border-teal-100 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-teal-700/70 font-bold block">
              Reserved Experience
            </span>
            <p className="text-xl font-serif text-gray-900 mt-0.5">{booking.packageTitle}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {pkg?.location || 'Destination'} &bull; {pkg?.duration || 'Guided Package'}
            </p>
          </div>
          <CheckCircle className="w-8 h-8 text-[#65c0ba] shrink-0" />
        </div>

        {/* Traveler & Departure Details */}
        <div className="px-6 py-5 grid grid-cols-2 gap-4 text-sm">
          <div className="bg-gray-50/80 p-3 rounded-lg">
            <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">
              Lead Traveler
            </span>
            <p className="font-semibold text-gray-900 mt-1">{booking.customerName}</p>
            <p className="text-xs text-gray-500 truncate">{booking.email}</p>
          </div>
          <div className="bg-gray-50/80 p-3 rounded-lg">
            <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block">
              Departure &amp; Party
            </span>
            <p className="font-semibold text-gray-900 mt-1">{booking.travelDate}</p>
            <p className="text-xs text-gray-500">{booking.guests} Guest(s)</p>
          </div>
        </div>

        {/* Perforated Cut Line */}
        <div className="relative flex items-center px-4">
          <span className="w-4 h-4 rounded-full bg-gray-100 border border-gray-200 -ml-6 shrink-0" />
          <div className="w-full border-t-2 border-dashed border-gray-200 mx-1" />
          <span className="w-4 h-4 rounded-full bg-gray-100 border border-gray-200 -mr-6 shrink-0" />
        </div>

        {/* Fare Breakdown & Total */}
        <div className="px-6 py-4 space-y-2 text-xs">
          {booking.promoCode && (
            <div className="flex justify-between text-gray-600">
              <span>Promo Code</span>
              <span className="font-mono font-bold text-[#4ea8a2]">{booking.promoCode}</span>
            </div>
          )}
          {booking.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>Group &amp; Promo Savings</span>
              <span>-${booking.discountAmount}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between pt-2.5 border-t border-gray-100">
            <span className="text-xs uppercase tracking-widest font-bold text-gray-700">
              Total Paid
            </span>
            <span className="text-2xl font-serif text-[#16222a]">${booking.totalPrice}</span>
          </div>
        </div>

        {/* Barcode Strip & Footer */}
        <div className="px-6 py-3.5 bg-[#16222a] text-gray-300 text-[10px] flex items-center justify-between">
          <span>Show this pass + valid ID at check-in</span>
          <span className="font-mono tracking-[0.25em] text-[#7be0d8]">
            GLOBETRIX TRAVEL
          </span>
        </div>
      </div>

      {/* Action Buttons (Hidden in Print) */}
      <div className="flex gap-3 max-w-xl mx-auto no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-100 text-gray-800 text-xs uppercase tracking-widest font-bold py-3 rounded cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Save 1-Page PDF
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex-1 bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold py-3 rounded cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );

  return (
    <>
      {ticketContent}
      {createPortal(ticketContent, portalEl)}
    </>
  );
}

export default function TourPackagesSection() {
  const { token, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [packages, setPackages] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Booking Modal States
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Promo Code States
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');

  // Review Modal States
  const [reviewPkg, setReviewPkg] = useState(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  });

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [maxBudget, setMaxBudget] = useState(3000);
  const [sortBy, setSortBy] = useState('default');

  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    travelDate: '',
    guests: 2,
  });

  useEffect(() => {
    fetch(`${API_URL}/packages`)
      .then((res) => res.json())
      .then((data) => {
        setPackages(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load packages:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!token) {
      setSavedIds([]);
      setOnlySaved(false);
      return;
    }
    fetch(`${API_URL}/users/saved`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setSavedIds((data.savedPackages || []).map((p) => p._id || p));
      })
      .catch((err) => console.error('Saved packages fetch error:', err));
  }, [token]);

  const requireLoginRedirect = () => {
    navigate('/login');
  };

  const filteredPackages = useMemo(() => {
    return packages
      .filter((pkg) => {
        if (onlySaved && !savedIds.includes(pkg._id)) return false;

        const query = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !query ||
          pkg.title.toLowerCase().includes(query) ||
          pkg.location.toLowerCase().includes(query) ||
          pkg.description.toLowerCase().includes(query);

        const matchesBudget = pkg.price <= Number(maxBudget);
        return matchesSearch && matchesBudget;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        return 0;
      });
  }, [packages, searchQuery, maxBudget, sortBy, onlySaved, savedIds]);

  const resetFilters = () => {
    setSearchQuery('');
    setMaxBudget(3000);
    setSortBy('default');
    setOnlySaved(false);
  };

  const handleToggleSave = async (pkgId) => {
    if (!isAuthenticated || !token) {
      requireLoginRedirect();
      return;
    }

    try {
      const res = await fetch(`${API_URL}/users/saved/${pkgId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSavedIds((data.savedPackages || []).map((p) => p._id || p));
      }
    } catch (err) {
      console.error('Save toggle failed:', err);
    }
  };

  const openBooking = (pkg) => {
    if (!isAuthenticated || !token) {
      requireLoginRedirect();
      return;
    }
    setSelectedPkg(pkg);
    setConfirmedBooking(null);
    setPromoInput('');
    setAppliedPromo(null);
    setPromoError('');
    setFormData({
      customerName: user?.name || '',
      email: user?.email || '',
      phone: '',
      travelDate: '',
      guests: 2,
    });
  };

  const openReviewModal = (pkg) => {
    if (!isAuthenticated || !token) {
      requireLoginRedirect();
      return;
    }
    setReviewPkg(pkg);
    setReviewSuccess(false);
    setReviewForm({ rating: 5, comment: '' });
  };

  const pricing = useMemo(() => {
    if (!selectedPkg) {
      return { subtotal: 0, groupDiscount: 0, promoDiscount: 0, finalTotal: 0 };
    }
    const guests = Math.max(1, Number(formData.guests || 1));
    const subtotal = selectedPkg.price * guests;
    const groupDiscount = guests >= 4 ? Math.round(subtotal * 0.1) : 0;
    const afterGroup = subtotal - groupDiscount;

    let promoDiscount = 0;
    if (appliedPromo) {
      promoDiscount =
        appliedPromo.discountType === 'percent'
          ? Math.round((afterGroup * appliedPromo.value) / 100)
          : Math.min(afterGroup, appliedPromo.value);
    }

    return {
      subtotal,
      groupDiscount,
      promoDiscount,
      finalTotal: Math.max(0, afterGroup - promoDiscount),
    };
  }, [selectedPkg, formData.guests, appliedPromo]);

  const handleApplyPromo = async () => {
    setPromoError('');
    if (!promoInput.trim() || !selectedPkg) return;

    try {
      const res = await fetch(`${API_URL}/promos/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: promoInput.trim(),
          subtotal: pricing.subtotal - pricing.groupDiscount,
          guests: Number(formData.guests || 1),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedPromo(null);
        setPromoError(data.error || 'Invalid promo code');
        return;
      }
      setAppliedPromo(data);
    } catch (err) {
      setPromoError('Could not validate promo code.');
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPkg || !token) return;

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          packageTitle: selectedPkg.title,
          ...formData,
          guests: Number(formData.guests),
          totalPrice: pricing.finalTotal,
          promoCode: appliedPromo ? appliedPromo.code : '',
          discountAmount: pricing.groupDiscount + pricing.promoDiscount,
        }),
      });

      if (res.ok) {
        const savedBooking = await res.json();
        setConfirmedBooking(savedBooking);
      }
    } catch (err) {
      console.error('Booking failed:', err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewPkg || !token) return;

    try {
      const res = await fetch(`${API_URL}/packages/${reviewPkg._id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment,
        }),
      });

      if (res.ok) {
        const updatedPkg = await res.json();
        setPackages((prev) =>
          prev.map((p) => (p._id === updatedPkg._id ? updatedPkg : p))
        );
        setReviewPkg(updatedPkg);
        setReviewSuccess(true);
        setReviewForm({ rating: 5, comment: '' });
      }
    } catch (err) {
      console.error('Review submission failed:', err);
    }
  };

  return (
    <section id="packages" className="py-20 lg:py-28 bg-white border-t border-gray-100">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-5xl font-serif text-gray-900 mb-4">
            Featured Tour & Hotel Packages
          </h2>
          <p className="text-gray-500 font-light leading-relaxed text-base sm:text-lg">
            Handpicked luxury escapes and guided adventures. Sign in to save favorites, leave reviews, and book instantly.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-[#fafafa] border border-gray-200 p-5 sm:p-6 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
            <div className="md:col-span-5">
              <label className="block text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">
                Search Destination or Package
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g., Italy, Maldives, Alpine..."
                  className="w-full bg-white border border-gray-300 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#65c0ba] transition"
                />
              </div>
            </div>

            <div className="md:col-span-4">
              <div className="flex justify-between text-xs uppercase tracking-widest font-bold mb-2">
                <span className="text-gray-500">Max Budget</span>
                <span className="text-[#65c0ba]">${maxBudget}</span>
              </div>
              <input
                type="range"
                min="500"
                max="3000"
                step="100"
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full accent-[#65c0ba] cursor-pointer h-2 bg-gray-200 rounded-lg"
              />
              <div className="flex justify-between text-[11px] text-gray-400 mt-1">
                <span>$500</span>
                <span>$3,000+</span>
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">
                Sort By
              </label>
              <div className="relative">
                <SlidersHorizontal className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-white border border-gray-300 pl-10 pr-3 py-2.5 text-sm outline-none focus:border-[#65c0ba] transition cursor-pointer"
                >
                  <option value="default">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 mt-4 pt-4 border-t border-gray-200/70 text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span>
                Showing <strong className="text-gray-900">{filteredPackages.length}</strong> of{' '}
                {packages.length} packages
              </span>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => setOnlySaved((prev) => !prev)}
                  className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                    onlySaved ? 'text-red-600 underline' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  Saved ({savedIds.length})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={requireLoginRedirect}
                  className="inline-flex items-center gap-1 text-[#65c0ba] hover:underline font-semibold cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" /> Sign in to unlock wishlist & reviews
                </button>
              )}
            </div>

            {(searchQuery || maxBudget < 3000 || sortBy !== 'default' || onlySaved) && (
              <button
                onClick={resetFilters}
                className="text-[#65c0ba] hover:underline font-semibold uppercase tracking-wider cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Packages Grid */}
        {loading ? (
          <p className="text-center text-gray-400 py-10">Loading packages from database...</p>
        ) : filteredPackages.length === 0 ? (
          <div className="text-center py-14 border border-dashed border-gray-200 space-y-3">
            <p className="text-xl font-serif text-gray-800">No packages match your filters</p>
            <p className="text-sm text-gray-500 font-light">
              Try increasing your budget slider or clearing your search term.
            </p>
            <button
              onClick={resetFilters}
              className="mt-2 bg-[#65c0ba] text-white text-xs uppercase tracking-widest font-bold px-5 py-2.5 cursor-pointer"
            >
              Show All Packages
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
            {filteredPackages.map((pkg) => {
              const isSaved = isAuthenticated && savedIds.includes(pkg._id);
              return (
                <div
                  key={pkg._id}
                  className="border border-gray-100 shadow-sm flex flex-col justify-between group bg-white"
                >
                  <div>
                    <div className="overflow-hidden h-48 relative">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleSave(pkg._id)}
                        title={isAuthenticated ? 'Save to Wishlist' : 'Login to save'}
                        aria-label={isSaved ? 'Remove from saved' : 'Save package'}
                        className="absolute top-3 right-3 bg-white/90 hover:bg-white p-2 rounded-full shadow transition cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isSaved ? 'fill-red-500 text-red-500' : 'text-gray-600'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#65c0ba]" />
                          {pkg.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#65c0ba]" />
                          {pkg.duration}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-gray-700">
                          <Star className="w-3.5 h-3.5 text-[#65c0ba] fill-current" />
                          {pkg.rating ?? 4.5}{' '}
                          <span className="font-normal text-gray-400">
                            ({pkg.reviews ?? 0})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => openReviewModal(pkg)}
                          className="inline-flex items-center gap-1 text-[#65c0ba] hover:underline font-medium cursor-pointer"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          {isAuthenticated ? 'Review' : 'Login to Review'}
                        </button>
                      </div>

                      <h3 className="text-xl font-serif text-gray-900">{pkg.title}</h3>
                      <p className="text-gray-500 font-light text-sm leading-relaxed">
                        {pkg.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0 border-t border-gray-50 flex items-center justify-between mt-4">
                    <div>
                      <span className="text-xs text-gray-400 block">Starting from</span>
                      <span className="text-xl font-serif text-gray-900">${pkg.price}</span>
                    </div>
                    <button
                      onClick={() => openBooking(pkg)}
                      className="bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold px-4 py-2.5 transition cursor-pointer"
                    >
                      {isAuthenticated ? 'Book Now' : 'Login to Book'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedPkg && isAuthenticated && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedPkg(null)}
        >
          <div
            className="bg-white max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPkg(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-800 cursor-pointer"
              aria-label="Close Booking Modal"
            >
              <X className="w-6 h-6" />
            </button>

            {confirmedBooking ? (
              <ETicketPortalView
                booking={confirmedBooking}
                pkg={selectedPkg}
                onClose={() => setSelectedPkg(null)}
              />
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <h3 className="text-2xl font-serif text-gray-900">
                  Book: {selectedPkg.title}
                </h3>
                <p className="text-xs text-gray-500">
                  ${selectedPkg.price} per guest • {selectedPkg.duration} (4+ guests save 10% automatically)
                </p>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#65c0ba]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                      Account Email
                    </label>
                    <input
                      type="email"
                      required
                      readOnly
                      value={formData.email}
                      className="w-full border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#65c0ba]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                      Travel Date
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.travelDate}
                      onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
                      className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#65c0ba]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                      Guests
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      required
                      value={formData.guests}
                      onChange={(e) => {
                        setFormData({ ...formData, guests: e.target.value });
                        setAppliedPromo(null);
                      }}
                      className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#65c0ba]"
                    />
                  </div>
                </div>

                {/* Promo Code Input */}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                    Promo Code (Optional)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="e.g., GLO15"
                        className="w-full border border-gray-300 pl-9 pr-3 py-2 text-xs uppercase outline-none focus:border-[#65c0ba]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="border border-gray-300 hover:border-gray-900 px-4 py-2 text-xs uppercase font-bold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoError && <p className="text-red-600 text-xs mt-1">{promoError}</p>}
                  {appliedPromo && (
                    <p className="text-teal-700 text-xs mt-1">
                      Code <strong>{appliedPromo.code}</strong> applied!
                    </p>
                  )}
                </div>

                {/* Live Price Summary */}
                <div className="bg-gray-50 p-3.5 space-y-1.5 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Subtotal ({formData.guests || 1} guests)</span>
                    <span>${pricing.subtotal}</span>
                  </div>
                  {pricing.groupDiscount > 0 && (
                    <div className="flex justify-between text-[#65c0ba] font-medium">
                      <span>Group Saver Discount (10% off 4+ guests)</span>
                      <span>-${pricing.groupDiscount}</span>
                    </div>
                  )}
                  {pricing.promoDiscount > 0 && (
                    <div className="flex justify-between text-[#65c0ba] font-medium">
                      <span>Promo Code ({appliedPromo?.code})</span>
                      <span>-${pricing.promoDiscount}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 text-sm font-semibold text-gray-900">
                    <span>Total Payable:</span>
                    <span className="text-lg font-serif text-[#65c0ba]">
                      ${pricing.finalTotal}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#65c0ba] hover:bg-[#4ea8a2] text-white uppercase tracking-widest text-xs font-bold py-3.5 transition cursor-pointer"
                >
                  Confirm Booking
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewPkg && isAuthenticated && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setReviewPkg(null)}
        >
          <div
            className="bg-white max-w-lg w-full p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setReviewPkg(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-800 cursor-pointer"
              aria-label="Close Review Modal"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-2xl font-serif text-gray-900 mb-1">
              Review: {reviewPkg.title}
            </h3>
            <p className="text-xs text-gray-500 mb-5">
              Posting as <strong>{user?.name}</strong> • Current rating:{' '}
              <strong>{reviewPkg.rating ?? 4.5}</strong> ({reviewPkg.reviews ?? 0} reviews)
            </p>

            {reviewSuccess && (
              <div className="bg-teal-50 border border-teal-200 text-teal-800 text-xs p-3 mb-4">
                Thanks! Your review has been added and the package rating is updated.
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  Star Rating
                </label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, rating: Number(e.target.value) })
                  }
                  className="w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#65c0ba] bg-white"
                >
                  <option value={5}>5 Stars — Amazing</option>
                  <option value={4}>4 Stars — Great</option>
                  <option value={3}>3 Stars — Good</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  Your Experience
                </label>
                <textarea
                  rows="3"
                  required
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, comment: e.target.value })
                  }
                  placeholder="Share highlights from the trip..."
                  className="w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#65c0ba] hover:bg-[#4ea8a2] text-white uppercase tracking-widest text-xs font-bold py-3.5 transition cursor-pointer"
              >
                Submit Review
              </button>
            </form>

            {Array.isArray(reviewPkg.reviewsList) && reviewPkg.reviewsList.length > 0 && (
              <div className="mt-6 pt-5 border-t border-gray-100 max-h-40 overflow-y-auto space-y-3">
                <h4 className="text-xs uppercase tracking-widest font-bold text-gray-500">
                  Recent Reviews
                </h4>
                {reviewPkg.reviewsList.slice(0, 4).map((r, i) => (
                  <div key={r._id || i} className="text-xs bg-gray-50 p-3 space-y-1">
                    <div className="flex justify-between font-semibold text-gray-800">
                      <span>{r.reviewerName}</span>
                      <span className="text-[#65c0ba]">{r.rating} ★</span>
                    </div>
                    <p className="text-gray-600 font-light">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}