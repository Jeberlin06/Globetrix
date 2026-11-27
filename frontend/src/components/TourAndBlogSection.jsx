import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Beach from '../assets/Beach1.jpg';
import Lake from '../assets/mountain.jpg';
import Coast from '../assets/coast.jpg';
import Sunset from '../assets/sunset.jpg'
import Blog1 from '../assets/blog1.jpg'
import Blog2 from '../assets/blog2.jpg'
import Blog3 from '../assets/blog3.jpg'

const sliderImages = [
  {
    url: Beach,
    alt: 'Tropical beach paradise',
  },
  {
    url: Lake,
    alt: 'Boat on a mountain lake',
  },
  {
    url: Coast,
    alt: 'Scenic European coast',
  },
  {
    url: Sunset,
    alt: 'Sunset over the ocean',
  },
];

const blogPosts = [
  {
    date: 'March 26, 2026',
    title: 'The Best Seaside Cafés in Europe',
    excerpt:
      'From cliffside terraces to bustling harbors, we’ve rounded up the most picturesque spots to enjoy your morning coffee with an unforgettable ocean view.',
    image:
      Blog2,
  },
  {
    date: 'February 28, 2026',
    title: 'Savoring the Flavors of Tuscany',
    excerpt:
      'Discover the joy of slow dining in Italy’s historic villages, where every meal is a celebration of fresh local ingredients, fine wine, and ancient culinary traditions.',
    image:
      Blog1,
  },
  {
    date: 'September 16, 2026',
    title: 'Chasing the Magic of Greece',
    excerpt:
      'Wander through sun-drenched pathways and iconic whitewashed villages. Here is your ultimate guide to exploring the hidden corners of the Mediterranean.',
    image:
      Blog3,
  },
];

export default function TourAndBlogSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === sliderImages.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? sliderImages.length - 1 : prev - 1));
  };

  // Auto-advance slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Top White Section: International Tour Management */}
      <section className="pt-20 lg:pt-28 pb-12 bg-white relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          {/* Heading */}
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-5xl font-serif text-gray-900 mb-5 leading-tight">
              International Tour Management.
            </h2>
            <p className="text-gray-500 font-light leading-relaxed text-base sm:text-lg">
              We handle every detail of your overseas journey, from seamless logistics and luxury accommodations to expertly guided excursions, ensuring a stress-free and unforgettable global travel experience.
            </p>
          </div>

          {/* Interactive Carousel */}
          <div className="relative max-w-5xl mx-auto">
            <div className="relative h-[300px] sm:h-[450px] lg:h-[580px] overflow-hidden shadow-xl bg-gray-100">
              {sliderImages.map((slide, index) => (
                <img
                  key={slide.url}
                  src={slide.url}
                  alt={slide.alt}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                    index === currentSlide ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
            </div>

            {/* Left Arrow */}
            <button
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="absolute top-1/2 -left-4 lg:-left-14 -translate-y-1/2 text-gray-700 hover:text-[#65c0ba] bg-white/90 lg:bg-transparent p-2 rounded-full shadow lg:shadow-none transition cursor-pointer"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>

            {/* Right Arrow */}
            <button
              onClick={nextSlide}
              aria-label="Next Slide"
              className="absolute top-1/2 -right-4 lg:-right-14 -translate-y-1/2 text-gray-700 hover:text-[#65c0ba] bg-white/90 lg:bg-transparent p-2 rounded-full shadow lg:shadow-none transition cursor-pointer"
            >
              <ChevronRight className="w-8 h-8" />
            </button>

            {/* Pagination Dots */}
            <div className="flex justify-center gap-2.5 mt-6">
              {sliderImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                    index === currentSlide
                      ? 'bg-white ring-2 ring-[#65c0ba]'
                      : 'bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Teal Slanted Section: Recent Blog Post */}
      <section className="relative bg-[#65c0ba] pt-48 sm:pt-60 pb-24 -mt-40 sm:-mt-52">
        {/* Diagonal Slant Top Edge */}
        <div
          className="absolute top-0 left-0 w-full h-24 sm:h-36 bg-white"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 25%, 0 100%)' }}
        ></div>

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          {/* Blog Heading */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-5xl font-serif text-gray-900 mb-5">
              Recent Blog Post
            </h2>
            <p className="text-white/90 font-light leading-relaxed text-base sm:text-lg">
              Explore our latest stories, destination guides, and travel tips. From cozy culinary experiences to breathtaking coastal getaways, find everything you need to inspire your next great adventure.
            </p>
          </div>

          {/* 3-Column Blog Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {blogPosts.map((post, idx) => (
              <article key={idx} className="bg-white shadow-sm group flex flex-col">
                <div className="overflow-hidden h-56">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-7 flex-1 flex flex-col">
                  <span className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                    {post.date}
                  </span>
                  <h3 className="text-2xl font-serif text-gray-900 group-hover:text-[#65c0ba] transition mb-3">
                    <a href="#blog">{post.title}</a>
                  </h3>
                  <p className="text-gray-500 font-light leading-relaxed text-sm sm:text-base">
                    {post.excerpt}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}