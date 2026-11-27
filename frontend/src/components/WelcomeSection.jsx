import { useState } from 'react';
import { Play, X } from 'lucide-react';

export default function WelcomeSection() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  return (
    <section id="welcome-section" className="py-20 lg:py-32 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          {/* Left Column: Travel Portrait Image */}
          <div>
            <img
              src="https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=900&q=80"
              alt="Hiker looking at snowy mountains"
              className="w-full h-[450px] lg:h-[600px] object-cover shadow-sm"
            />
          </div>

          {/* Right Column: Editorial Text & Video Button */}
          <div className="space-y-6">
            <h2 className="text-3xl sm:text-4xl font-serif text-gray-900">
              Explore the Outdoors
            </h2>

            <p className="text-gray-500 font-light leading-relaxed text-base sm:text-lg">
              We connect travelers with remote destinations, scenic trails, and unforgettable natural landscapes. Whether you are seeking a rugged hike through the highlands or a peaceful retreat by the river, we have a route for you.
            </p>

            <p className="text-gray-500 font-light leading-relaxed text-base sm:text-lg">
              Pack your bags, leave the crowd behind, and find your next adventure.
            </p>

            {/* Watch The Video Trigger */}
            <div className="pt-4">
              <button
                onClick={() => setIsVideoOpen(true)}
                className="group inline-flex items-center gap-4 text-[#65c0ba] hover:text-[#4ea8a2] transition cursor-pointer"
              >
                <span className="w-12 h-12 rounded-full border-2 border-gray-200 group-hover:border-[#65c0ba] flex items-center justify-center transition duration-300">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </span>
                <span className="uppercase tracking-[0.2em] text-xs sm:text-sm font-bold">
                  WATCH OUR STORY
                </span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Video Modal Popup */}
      {isVideoOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setIsVideoOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsVideoOpen(false)}
              className="absolute -top-12 right-0 text-white hover:text-[#65c0ba] transition flex items-center gap-1 cursor-pointer"
              aria-label="Close Video"
            >
              <span className="text-sm uppercase tracking-wider">Close</span>
              <X className="w-6 h-6" />
            </button>

            {/* Embedded Travel Video */}
            <iframe
              className="w-full h-full"
              src="https://www.youtube.com/embed/LXb3EKWsInQ?autoplay=1"
              title="Travel Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </section>
  );
}