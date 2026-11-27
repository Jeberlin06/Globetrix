import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import SubPageHero from '../components/SubPageHero';

const API_URL = `${import.meta.env.VITE_API_URL || 'https://globetrix.onrender.com'}/api`;

const escapeCsvCell = (val) => {
  const str = String(val ?? '');
  return `"${str.replace(/"/g, '""')}"`;
};

export default function AdminDashboard() {
  const { token, user, logout } = useAuth();

  const [analytics, setAnalytics] = useState(null);
  const [promos, setPromos] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingFilter, setBookingFilter] = useState('All');
  const [messages, setMessages] = useState([]);
  const [packages, setPackages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);

  const [promoError, setPromoError] = useState('');
  const [newPromo, setNewPromo] = useState({
    code: '',
    discountType: 'percent',
    value: '',
    minGuests: '',
    maxUses: '',
  });

  const [newPkg, setNewPkg] = useState({
    title: '',
    location: '',
    price: '',
    duration: '',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    description: '',
  });

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const loadAdminData = async () => {
    const headers = { Authorization: `Bearer ${token}` };
    const [aRes, prRes, bRes, mRes, pRes, sRes] = await Promise.all([
      fetch(`${API_URL}/admin/analytics`, { headers }),
      fetch(`${API_URL}/promos`, { headers }),
      fetch(`${API_URL}/bookings`, { headers }),
      fetch(`${API_URL}/contact`, { headers }),
      fetch(`${API_URL}/packages`),
      fetch(`${API_URL}/subscribers`, { headers }),
    ]);

    if (aRes.ok) setAnalytics(await aRes.json());
    if (prRes.ok) setPromos(await prRes.json());
    if (bRes.ok) setBookings(await bRes.json());
    if (mRes.ok) setMessages(await mRes.json());
    if (pRes.ok) setPackages(await pRes.json());
    if (sRes.ok) setSubscribers(await sRes.json());
  };

  useEffect(() => {
    if (token) {
      loadAdminData();
    }
  }, [token]);

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    setPromoError('');

    const res = await fetch(`${API_URL}/promos`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        code: newPromo.code.trim().toUpperCase(),
        discountType: newPromo.discountType,
        value: Number(newPromo.value),
        minGuests: Number(newPromo.minGuests) || 1,
        maxUses: Number(newPromo.maxUses) || 50,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setPromoError(data.error || 'Could not create promo code.');
      return;
    }

    setNewPromo({
      code: '',
      discountType: 'percent',
      value: '',
      minGuests: '',
      maxUses: '',
    });
    loadAdminData();
  };

  const handleTogglePromo = async (promo) => {
    await fetch(`${API_URL}/promos/${promo._id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ active: !promo.active }),
    });
    loadAdminData();
  };

  const handleDeletePromo = async (id) => {
    await fetch(`${API_URL}/promos/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadAdminData();
  };

  const handleAddPackage = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/packages`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ ...newPkg, price: Number(newPkg.price) }),
    });
    if (res.ok) {
      setNewPkg({
        title: '',
        location: '',
        price: '',
        duration: '',
        image:
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
        description: '',
      });
      loadAdminData();
    }
  };

  const handleDeletePackage = async (id) => {
    await fetch(`${API_URL}/packages/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadAdminData();
  };

  const handleStatusChange = async (id, status) => {
    await fetch(`${API_URL}/bookings/${id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status }),
    });
    loadAdminData();
  };

  const handleDeleteBooking = async (id) => {
    await fetch(`${API_URL}/bookings/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadAdminData();
  };

  const handleToggleResolved = async (id, resolved) => {
    await fetch(`${API_URL}/contact/${id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ resolved: !resolved }),
    });
    loadAdminData();
  };

  const handleDeleteMessage = async (id) => {
    await fetch(`${API_URL}/contact/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadAdminData();
  };

  const maxTopRevenue = analytics?.topPackages?.[0]?.revenue || 1;
  const visibleBookings =
    bookingFilter === 'All'
      ? bookings
      : bookings.filter((b) => (b.status || 'Confirmed') === bookingFilter);

  const handleExportBookingsCsv = () => {
    const headers = [
      'Booking ID',
      'Customer Name',
      'Email',
      'Phone',
      'Package',
      'Travel Date',
      'Guests',
      'Promo Code',
      'Discount ($)',
      'Total Price ($)',
      'Status',
    ];

    const rows = visibleBookings.map((b) => [
      b._id,
      b.customerName,
      b.email,
      b.phone || '',
      b.packageTitle,
      b.travelDate,
      b.guests,
      b.promoCode || '',
      b.discountAmount || 0,
      b.totalPrice,
      b.status || 'Confirmed',
    ]);

    const csvContent = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map(escapeCsvCell).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute(
      'download',
      `globetrix-bookings-${bookingFilter.toLowerCase()}-${dateStamp}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <SubPageHero
        title="Globetrix Admin Dashboard"
        subtitle="Revenue analytics, promo codes, packages, and customer operations"
      />

      <div className="max-w-6xl mx-auto px-6 py-16 space-y-16">
        <div className="flex items-center justify-between flex-wrap gap-4 border-b pb-4">
          <p className="text-sm text-gray-600">
            Signed in as <strong className="text-gray-900">{user?.name}</strong> ({user?.email}) —{' '}
            <span className="uppercase text-xs font-bold text-[#65c0ba]">{user?.role}</span>
          </p>
          <button
            onClick={logout}
            className="text-xs uppercase tracking-widest border border-gray-300 px-4 py-2 hover:bg-gray-100 cursor-pointer"
          >
            Logout
          </button>
        </div>

        {/* Revenue & KPI Analytics */}
        {analytics && (
          <div className="space-y-6">
            <h2 className="text-2xl font-serif text-gray-900">Revenue & Booking Analytics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="border border-gray-200 p-5 bg-white shadow-sm">
                <span className="text-xs uppercase tracking-widest text-gray-400 font-bold">
                  Confirmed Revenue
                </span>
                <p className="text-3xl font-serif text-[#65c0ba] mt-2">
                  ${analytics.totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="border border-gray-200 p-5 bg-white shadow-sm">
                <span className="text-xs uppercase tracking-widest text-gray-400 font-bold">
                  Pending Pipeline
                </span>
                <p className="text-3xl font-serif text-gray-900 mt-2">
                  ${analytics.pendingRevenue.toLocaleString()}
                </p>
              </div>
              <div className="border border-gray-200 p-5 bg-white shadow-sm">
                <span className="text-xs uppercase tracking-widest text-gray-400 font-bold">
                  Avg. Booking Value
                </span>
                <p className="text-3xl font-serif text-gray-900 mt-2">
                  ${analytics.averageOrderValue.toLocaleString()}
                </p>
              </div>
              <div className="border border-gray-200 p-5 bg-white shadow-sm">
                <span className="text-xs uppercase tracking-widest text-gray-400 font-bold">
                  Confirmed Travelers
                </span>
                <p className="text-3xl font-serif text-gray-900 mt-2">
                  {analytics.totalGuests} Guests
                </p>
              </div>
            </div>

            {analytics.topPackages?.length > 0 && (
              <div className="border border-gray-200 p-6 bg-white space-y-4">
                <h3 className="text-sm uppercase tracking-widest font-bold text-gray-600">
                  Top Destinations by Confirmed Revenue
                </h3>
                {analytics.topPackages.map((tp) => (
                  <div key={tp.title} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-800">
                      <span>{tp.title}</span>
                      <span>${tp.revenue.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 overflow-hidden">
                      <div
                        className="h-full bg-[#65c0ba]"
                        style={{
                          width: `${Math.max(8, Math.round((tp.revenue / maxTopRevenue) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Promo Code Manager */}
        <div className="bg-gray-50 p-6 sm:p-8 border border-gray-200 space-y-6">
          <h2 className="text-2xl font-serif text-gray-900">Promo Codes & Discounts</h2>
          <form onSubmit={handleCreatePromo} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-gray-500 font-bold mb-1">
                Promo Code
              </label>
              <input
                type="text"
                placeholder="e.g. GLOBETRIX15"
                required
                value={newPromo.code}
                onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                className="w-full border bg-white px-3 py-2.5 text-sm uppercase outline-none focus:border-[#65c0ba]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-gray-500 font-bold mb-1">
                Discount Type
              </label>
              <select
                value={newPromo.discountType}
                onChange={(e) => setNewPromo({ ...newPromo, discountType: e.target.value })}
                className="w-full border bg-white px-3 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
              >
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed ($)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-gray-500 font-bold mb-1">
                Discount Value
              </label>
              <input
                type="number"
                placeholder="e.g. 15 or 100"
                required
                min="1"
                value={newPromo.value}
                onChange={(e) => setNewPromo({ ...newPromo, value: e.target.value })}
                className="w-full border bg-white px-3 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-gray-500 font-bold mb-1">
                Min Guests
              </label>
              <input
                type="number"
                placeholder="Min guests (e.g. 1)"
                min="1"
                value={newPromo.minGuests}
                onChange={(e) => setNewPromo({ ...newPromo, minGuests: e.target.value })}
                className="w-full border bg-white px-3 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-gray-500 font-bold mb-1">
                Max Uses
              </label>
              <input
                type="number"
                placeholder="Max uses (e.g. 50)"
                min="1"
                value={newPromo.maxUses}
                onChange={(e) => setNewPromo({ ...newPromo, maxUses: e.target.value })}
                className="w-full border bg-white px-3 py-2.5 text-sm outline-none focus:border-[#65c0ba]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold py-3 px-4 transition cursor-pointer"
            >
              + Create Code
            </button>
          </form>

          {promoError && <p className="text-red-600 text-xs">{promoError}</p>}

          {promos.length > 0 && (
            <div className="space-y-2">
              {promos.map((pr) => (
                <div
                  key={pr._id}
                  className="flex items-center justify-between gap-4 bg-white border p-3.5 text-sm flex-wrap"
                >
                  <div>
                    <strong className="font-mono text-[#65c0ba]">{pr.code}</strong> —{' '}
                    {pr.discountType === 'percent' ? `${pr.value}% off` : `$${pr.value} off`} (Min{' '}
                    {pr.minGuests} guests • Used {pr.usedCount}/{pr.maxUses})
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleTogglePromo(pr)}
                      className={`text-xs uppercase font-semibold cursor-pointer ${
                        pr.active !== false ? 'text-teal-700' : 'text-amber-700'
                      }`}
                    >
                      {pr.active !== false ? 'Active (Pause)' : 'Paused (Activate)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePromo(pr._id)}
                      className="text-xs uppercase text-red-600 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add New Package Form */}
        <div className="bg-gray-50 p-6 sm:p-8 border border-gray-200">
          <h2 className="text-2xl font-serif text-gray-900 mb-6">Add New Tour Package</h2>
          <form onSubmit={handleAddPackage} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Package Title"
              required
              value={newPkg.title}
              onChange={(e) => setNewPkg({ ...newPkg, title: e.target.value })}
              className="border bg-white px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Location (e.g., Bali, Indonesia)"
              required
              value={newPkg.location}
              onChange={(e) => setNewPkg({ ...newPkg, location: e.target.value })}
              className="border bg-white px-4 py-2.5 text-sm"
            />
            <input
              type="number"
              placeholder="Price in USD (e.g., 1499)"
              required
              value={newPkg.price}
              onChange={(e) => setNewPkg({ ...newPkg, price: e.target.value })}
              className="border bg-white px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Duration (e.g., 5 Days / 4 Nights)"
              required
              value={newPkg.duration}
              onChange={(e) => setNewPkg({ ...newPkg, duration: e.target.value })}
              className="border bg-white px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Image URL"
              required
              value={newPkg.image}
              onChange={(e) => setNewPkg({ ...newPkg, image: e.target.value })}
              className="border bg-white px-4 py-2.5 text-sm md:col-span-2"
            />
            <textarea
              placeholder="Short description..."
              required
              rows="2"
              value={newPkg.description}
              onChange={(e) => setNewPkg({ ...newPkg, description: e.target.value })}
              className="border bg-white px-4 py-2.5 text-sm md:col-span-2"
            />
            <button
              type="submit"
              className="bg-[#65c0ba] text-white text-xs uppercase tracking-widest font-bold py-3 px-6 md:col-span-2 w-fit cursor-pointer"
            >
              + Create Package
            </button>
          </form>
        </div>

        {/* Active Packages */}
        <div>
          <h2 className="text-2xl font-serif text-gray-900 mb-4">
            Active Packages ({packages.length})
          </h2>
          <div className="space-y-3">
            {packages.map((p) => (
              <div key={p._id} className="flex items-center justify-between border p-4 bg-white">
                <div>
                  <strong className="text-gray-900">{p.title}</strong> — {p.location} (${p.price})
                </div>
                <button
                  onClick={() => handleDeletePackage(p._id)}
                  className="text-xs uppercase tracking-wider text-red-600 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Bookings Table */}
        <div>
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <h2 className="text-2xl font-serif text-gray-900">
              Customer Bookings ({visibleBookings.length})
            </h2>
            <div className="flex items-center gap-3">
              <select
                value={bookingFilter}
                onChange={(e) => setBookingFilter(e.target.value)}
                className="border bg-white px-3 py-1.5 text-xs uppercase tracking-wider"
              >
                <option value="All">All Statuses</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <button
                type="button"
                onClick={handleExportBookingsCsv}
                className="bg-[#16222a] hover:bg-[#243743] text-white text-xs uppercase tracking-widest font-bold px-4 py-2 transition cursor-pointer"
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Package</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Guests</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleBookings.map((b) => (
                  <tr key={b._id} className="border-t">
                    <td className="p-3">
                      {b.customerName} ({b.email})
                    </td>
                    <td className="p-3">{b.packageTitle}</td>
                    <td className="p-3">{b.travelDate}</td>
                    <td className="p-3">{b.guests}</td>
                    <td className="p-3 font-semibold">
                      ${b.totalPrice}
                      {b.promoCode && (
                        <span className="block text-[11px] text-[#65c0ba] font-mono">
                          Code: {b.promoCode}
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <select
                        value={b.status || 'Confirmed'}
                        onChange={(e) => handleStatusChange(b._id, e.target.value)}
                        className="border px-2 py-1 text-xs bg-white"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Pending">Pending</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteBooking(b._id)}
                        className="text-xs uppercase text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contact Messages */}
        <div>
          <h2 className="text-2xl font-serif text-gray-900 mb-4">
            Contact Inquiries ({messages.length})
          </h2>
          <div className="space-y-3">
            {messages.map((m) => (
              <div
                key={m._id}
                className="border p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap text-sm font-semibold text-gray-900">
                    <span>{m.name}</span>
                    <span className="font-normal text-gray-500">({m.email})</span>
                    <span
                      className={`text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        m.resolved
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {m.resolved ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{m.message}</p>
                </div>
                <div className="flex items-center gap-4 text-xs uppercase tracking-wider shrink-0">
                  <button
                    onClick={() => handleToggleResolved(m._id, m.resolved)}
                    className="text-[#65c0ba] hover:underline font-semibold cursor-pointer"
                  >
                    {m.resolved ? 'Reopen' : 'Mark Resolved'}
                  </button>
                  <button
                    onClick={() => handleDeleteMessage(m._id)}
                    className="text-red-600 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Subscribers */}
        <div>
          <h2 className="text-2xl font-serif text-gray-900 mb-4">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          {subscribers.length === 0 ? (
            <p className="text-sm text-gray-400">No newsletter subscribers yet.</p>
          ) : (
            <div className="border bg-white divide-y">
              {subscribers.map((s) => (
                <div key={s._id} className="p-3.5 text-sm text-gray-700 flex justify-between">
                  <span>{s.email}</span>
                  <span className="text-xs text-gray-400">
                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}