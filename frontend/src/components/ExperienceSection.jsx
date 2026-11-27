const experiences = [
  {
    title: 'Culinary Adventures',
    description:
      'Savor authentic local flavors and world-class cuisine crafted by passionate chefs on every journey.',
    icon: (
      <svg className="w-16 h-16 text-[#65c0ba] mx-auto mb-6" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 36h40a20 20 0 0 1-40 0z" />
        <path d="M8 36h48" />
        <path d="M24 24c0-4 4-4 4-8s-4-4-4-8" />
        <path d="M32 26c0-4 4-4 4-8s-4-4-4-8" />
        <path d="M40 24c0-4 4-4 4-8s-4-4-4-8" />
      </svg>
    ),
  },
  {
    title: 'Global Exploration',
    description:
      'Discover hidden gems and famous landmarks across continents with expert-guided itineraries.',
    icon: (
      <svg className="w-16 h-16 text-[#65c0ba] mx-auto mb-6" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="32" cy="30" r="18" />
        <ellipse cx="32" cy="30" rx="8" ry="18" />
        <path d="M14 30h36" />
        <path d="M22 54h20M32 48v6" />
      </svg>
    ),
  },
  {
    title: 'Flight Booking',
    description:
      'Enjoy seamless travel with curated flights and premium options to your dream destinations.',
    icon: (
      <svg className="w-16 h-16 text-[#65c0ba] mx-auto mb-6" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M54 14L10 32l16 6 6 16 22-40z" />
        <path d="M26 38l28-24" />
      </svg>
    ),
  },
  {
    title: 'Tropical Escapes',
    description:
      'Unwind on pristine beaches and stay at luxurious seaside resorts designed for pure relaxation.',
    icon: (
      <svg className="w-16 h-16 text-[#65c0ba] mx-auto mb-6" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M14 28c4-12 32-12 36 0H14z" />
        <path d="M32 28v22" />
        <path d="M10 50h44" />
        <circle cx="48" cy="14" r="4" />
      </svg>
    ),
  },
  {
    title: 'Mountain Treks',
    description:
      'Challenge yourself with guided climbs, rugged trails, and panoramic views from the world`s highest peaks.',
    icon: (
      <svg className="w-16 h-16 text-[#65c0ba] mx-auto mb-6" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M8 50L26 20l10 16 8-10 12 24H8z" />
        <path d="M26 20v-8h8l-2 4 2 4h-8" />
      </svg>
    ),
  },
  {
    title: 'Curated Journeys',
    description:
      'Navigate off-the-beaten-path trails and tailored expeditions designed for the curious traveler.',
    icon: (
      <svg className="w-16 h-16 text-[#65c0ba] mx-auto mb-6" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M32 10c-11 0-18 8-18 18 0 10 11 18 11 18h14s11-8 11-18c0-10-7-18-18-18z" />
        <rect x="27" y="50" width="10" height="6" />
        <path d="M27 46l1 4M37 46l-1 4" />
      </svg>
    ),
  },
];

export default function ExperienceSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#fafafa] border-t border-gray-100">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-serif text-gray-900 mb-4">
            Experience Once In Your Life Time
          </h2>
          <p className="text-gray-500 font-light leading-relaxed text-base sm:text-lg">
            Embark on journeys that challenge, inspire, and stay with you forever. Explore the world's most breathtaking landscapes and create unforgettable memories.
          </p>
        </div>

        {/* 6-Item Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14 text-center">
          {experiences.map((item) => (
            <div key={item.title} className="px-4">
              {item.icon}
              <h3 className="text-2xl font-serif text-gray-900 mb-3">
                {item.title}
              </h3>
              <p className="text-gray-500 font-light leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}