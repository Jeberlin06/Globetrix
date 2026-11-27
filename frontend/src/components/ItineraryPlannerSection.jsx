import { useState, useEffect } from 'react';
import { Compass, Calendar, Sparkles, Plus, Trash2, ArrowDown } from 'lucide-react';

const API_URL = `${import.meta.env.VITE_API_URL || 'https://globetrix.onrender.com'}/api`;

const FALLBACK_RATES = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  INR: { symbol: '₹', rate: 84 },
};

const STYLE_TEMPLATES = {
  Relaxation: [
    {
      morning: 'Leisurely beachfront breakfast & spa wellness ritual',
      afternoon: 'Private poolside cabana & coastal scenic cruise',
      evening: 'Sunset aperitif & candlelit tasting dinner',
    },
    {
      morning: 'Guided sunrise yoga & botanical garden walk',
      afternoon: 'Boutique village stroll & artisan café hopping',
      evening: 'Stargazing lounge experience with live acoustic music',
    },
    {
      morning: 'Late brunch & private thermal bath session',
      afternoon: 'Secluded cove relaxation & yacht charter',
      evening: 'Chef’s signature farewell seafood dinner',
    },
  ],
  Adventure: [
    {
      morning: 'Guided mountain ridge trek & panoramic viewpoint',
      afternoon: 'Kayaking & snorkeling in crystal-clear waters',
      evening: 'Bonfire dinner & local storytelling night',
    },
    {
      morning: '4x4 off-road expedition to hidden waterfalls',
      afternoon: 'Ziplining through the forest canopy',
      evening: 'Night market street-food safari',
    },
    {
      morning: 'Sunrise cliffside hike & wildlife spotting',
      afternoon: 'White-water rafting or surf lesson',
      evening: 'Rooftop celebration dinner overlooking the skyline',
    },
  ],
  'Culture & Food': [
    {
      morning: 'Historic old-town walking tour & landmark museum entry',
      afternoon: 'Hands-on cooking class with a local master chef',
      evening: 'Traditional folk performance & regional wine pairing',
    },
    {
      morning: 'Artisan market visit & spice-tasting workshop',
      afternoon: 'Architectural heritage tour & gallery visits',
      evening: 'Multi-course heritage dining experience',
    },
    {
      morning: 'Sunrise temple or monument visit before crowds',
      afternoon: 'Vineyard or coffee estate tour with tasting',
      evening: 'Curated neighborhood tapas & music crawl',
    },
  ],
};

export default function ItineraryPlannerSection() {
  const [packages, setPackages] = useState([]);
  const [selectedPkgId, setSelectedPkgId] = useState('');
  const [daysCount, setDaysCount] = useState(3);
  const [travelStyle, setTravelStyle] = useState('Relaxation');
  const [guestsCount, setGuestsCount] = useState(2);
  const [currency, setCurrency] = useState('USD');
  const [ratesMap, setRatesMap] = useState(FALLBACK_RATES);
  const [ratesStatus, setRatesStatus] = useState('Live FX');
  const [days, setDays] = useState([]);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    fetch('https://open.er-api.com/v6/latest/USD')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data?.rates) {
          setRatesMap({
            USD: { symbol: '$', rate: 1 },
            EUR: { symbol: '€', rate: Number(data.rates.EUR) || FALLBACK_RATES.EUR.rate },
            GBP: { symbol: '£', rate: Number(data.rates.GBP) || FALLBACK_RATES.GBP.rate },
            INR: { symbol: '₹', rate: Number(data.rates.INR) || FALLBACK_RATES.INR.rate },
          });
          setRatesStatus('Live FX');
        }
      })
      .catch(() => {
        setRatesStatus('Estimated FX');
      });
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/packages`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPackages(data);
          setSelectedPkgId(data[0]._id);
        }
      })
      .catch((err) => console.error('Packages fetch error:', err));
  }, []);

  const generateItinerary = (count = daysCount, style = travelStyle) => {
    const templates = STYLE_TEMPLATES[style] || STYLE_TEMPLATES.Relaxation;
    const generated = Array.from({ length: count }, (_, idx) => {
      const tpl = templates[idx % templates.length];
      return {
        day: idx + 1,
        morning: tpl.morning,
        afternoon: tpl.afternoon,
        evening: tpl.evening,
        customNote: '',
      };
    });
    setDays(generated);
  };

  useEffect(() => {
    generateItinerary(daysCount, travelStyle);
  }, [daysCount, travelStyle]);

  const handleNoteChange = (dayIndex, value) => {
    setDays((prev) =>
      prev.map((d, i) => (i === dayIndex ? { ...d, customNote: value } : d))
    );
  };

  const addExtraDay = () => {
    if (days.length >= 10) return;
    const templates = STYLE_TEMPLATES[travelStyle] || STYLE_TEMPLATES.Relaxation;
    const tpl = templates[days.length % templates.length];
    setDays((prev) => [
      ...prev,
      {
        day: prev.length + 1,
        morning: tpl.morning,
        afternoon: tpl.afternoon,
        evening: tpl.evening,
        customNote: newNote.trim(),
      },
    ]);
    setNewNote('');
  };

  const removeDay = (idx) => {
    if (days.length <= 1) return;
    setDays((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((d, i) => ({ ...d, day: i + 1 }))
    );
  };

  const activePackage = packages.find((p) => p._id === selectedPkgId);
  const rateInfo = ratesMap[currency] || ratesMap.USD;
  const basePackagePrice = activePackage?.price || 1000;
  const durationMultiplier = (days.length || 3) / 3;
  const rawEstimate = Math.round(basePackagePrice * durationMultiplier * guestsCount);
  const groupSavings = guestsCount >= 4 ? Math.round(rawEstimate * 0.1) : 0;
  const estimatedTotal = Math.max(0, rawEstimate - groupSavings);

  const formatMoney = (usdAmount) =>
    `${rateInfo.symbol}${Math.round(usdAmount * rateInfo.rate).toLocaleString()}`;

  const scrollToPackages = () => {
    const el = document.getElementById('packages');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="itinerary-planner" className="py-20 lg:py-28 bg-[#fafafa] border-t border-gray-100">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#65c0ba] font-bold mb-2">
            <Sparkles className="w-4 h-4" /> Globetrix Trip Designer
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif text-gray-900 mb-4">
            Custom Day-by-Day Itinerary Builder
          </h2>
          <p className="text-gray-500 font-light text-base">
            Choose a destination, trip length, and travel style to preview, customize, and estimate your daily schedule.
          </p>
        </div>

        {/* Builder Controls */}
        <div className="bg-white border border-gray-200 p-6 shadow-sm mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">
                Destination Package
              </label>
              <div className="relative">
                <Compass className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedPkgId}
                  onChange={(e) => setSelectedPkgId(e.target.value)}
                  className="w-full border border-gray-300 pl-10 pr-3 py-2.5 text-sm bg-white outline-none focus:border-[#65c0ba]"
                >
                  {packages.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title} ({p.location})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">
                Trip Length
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={daysCount}
                  onChange={(e) => setDaysCount(Number(e.target.value))}
                  className="w-full border border-gray-300 pl-10 pr-3 py-2.5 text-sm bg-white outline-none focus:border-[#65c0ba]"
                >
                  <option value={3}>3 Days Escape</option>
                  <option value={5}>5 Days Explorer</option>
                  <option value={7}>7 Days Grand Tour</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">
                Travel Style
              </label>
              <select
                value={travelStyle}
                onChange={(e) => setTravelStyle(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2.5 text-sm bg-white outline-none focus:border-[#65c0ba]"
              >
                <option value="Relaxation">Relaxation & Luxury</option>
                <option value="Adventure">Adventure & Outdoors</option>
                <option value="Culture & Food">Culture & Gastronomy</option>
              </select>
            </div>
          </div>
        </div>

        {/* Day Cards */}
        <div className="space-y-4">
          {days.map((item, idx) => (
            <div
              key={item.day}
              className="bg-white border border-gray-200 p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-xl font-serif text-gray-900">
                  Day {item.day}
                  {activePackage ? ` — ${activePackage.location}` : ''}
                </h3>
                {days.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDay(idx)}
                    className="text-xs text-red-500 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove Day
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-gray-50 p-3.5">
                  <span className="block text-[11px] uppercase tracking-wider font-bold text-[#65c0ba] mb-1">
                    Morning
                  </span>
                  <p className="text-gray-700 font-light">{item.morning}</p>
                </div>
                <div className="bg-gray-50 p-3.5">
                  <span className="block text-[11px] uppercase tracking-wider font-bold text-[#65c0ba] mb-1">
                    Afternoon
                  </span>
                  <p className="text-gray-700 font-light">{item.afternoon}</p>
                </div>
                <div className="bg-gray-50 p-3.5">
                  <span className="block text-[11px] uppercase tracking-wider font-bold text-[#65c0ba] mb-1">
                    Evening
                  </span>
                  <p className="text-gray-700 font-light">{item.evening}</p>
                </div>
              </div>

              <div>
                <input
                  type="text"
                  value={item.customNote}
                  onChange={(e) => handleNoteChange(idx, e.target.value)}
                  placeholder="Add a personal note or special request for this day..."
                  className="w-full border border-gray-200 px-3.5 py-2 text-xs text-gray-700 outline-none focus:border-[#65c0ba]"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Live Cost & Currency Estimator */}
        <div className="mt-6 bg-white border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <label className="block uppercase tracking-wider text-gray-400 font-bold mb-1">
                Travelers
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={guestsCount}
                onChange={(e) => setGuestsCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-24 border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-[#65c0ba]"
              />
            </div>
            <div>
              <label className="block uppercase tracking-wider text-gray-400 font-bold mb-1">
                Currency ({ratesStatus})
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="border border-gray-300 px-2.5 py-1.5 text-sm bg-white outline-none focus:border-[#65c0ba]"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
              </select>
            </div>
            {groupSavings > 0 && (
              <span className="text-emerald-700 font-semibold bg-emerald-50 px-3 py-1.5 rounded">
                10% Group Discount: -{formatMoney(groupSavings)}
              </span>
            )}
          </div>

          <div className="text-left sm:text-right">
            <span className="block text-[11px] uppercase tracking-widest text-gray-400 font-bold">
              Estimated {days.length}-Day Trip Total
            </span>
            <span className="text-2xl font-serif text-[#16222a]">
              {formatMoney(estimatedTotal)}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-gray-200 p-5">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Optional note for new day..."
              className="border border-gray-300 px-3 py-2 text-xs flex-1 sm:w-56 outline-none focus:border-[#65c0ba]"
            />
            <button
              type="button"
              onClick={addExtraDay}
              className="inline-flex items-center gap-1 border border-gray-300 hover:border-gray-900 text-gray-800 text-xs uppercase tracking-wider font-bold px-4 py-2 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Day
            </button>
          </div>

          <button
            type="button"
            onClick={scrollToPackages}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#65c0ba] hover:bg-[#4ea8a2] text-white text-xs uppercase tracking-widest font-bold px-6 py-3 transition cursor-pointer"
          >
            Book {activePackage ? activePackage.title : 'This Trip'}
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}