import { Star } from 'lucide-react';
import Clare from '../assets/women.jpg'
import Rogie from '../assets/man1.jpg'
import John from '../assets/man2.jpg'
import Food from  '../assets/food.jpg'
import Resort from '../assets/resort.jpg'
import Hotel from  '../assets/hotel.jpg'
import Mountain from '../assets/mountain1.jpg'
const testimonials = [
  {
    name: 'Clare Gupta',
    avatar: Clare,
    quote:
      '“From the moment we landed, every single detail was handled with care. Our guide knew all the hidden trails and local spots we never would have found on our own. Truly the trip of a lifetime!”',
  },
  {
    name: 'Rogie Slater',
    avatar: Rogie,
    quote:
      '“I’ve booked several international tours before, but nothing compares to this level of seamless organization. Great accommodations, unforgettable landscapes, and zero stress from start to finish.”',
  },
  {
    name: 'John Doe',
    avatar: John,
    quote:
      '“The custom itinerary struck the perfect balance between thrilling mountain treks and relaxing coastal downtime. Already planning my next adventure with their team!”',
  },
];

const destinations = [
  {
    title: 'Food & Wines',
    reviews: '3,239 reviews',
    rating: 4.5,
    image: Food,
  },
  {
    title: 'Resort & Spa',
    reviews: '4,921 reviews',
    rating: 4.5,
    image: Resort,
  },
  {
    title: 'Hotel Rooms',
    reviews: '2,112 reviews',
    rating: 4.0,
    image: Hotel,
  },
  {
    title: 'Mountain Climbing',
    reviews: '6,421 reviews',
    rating: 4.0,
    image: Mountain,
  },
];

export default function CustomersAndDestinations() {
  return (
    <>
      {/* Happy Customers Section */}
      <section className="py-20 lg:py-28 bg-[#fafafa] border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl sm:text-5xl font-serif text-gray-900 text-center mb-16">
            Happy Customers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {testimonials.map((item) => (
              <div key={item.name} className="space-y-6">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-16 h-16 rounded-full object-cover shadow-sm"
                />
                <blockquote className="text-gray-700 italic font-light leading-relaxed text-base sm:text-lg">
                  {item.quote}
                </blockquote>
                <p className="text-gray-400 italic font-light">
                  — {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Destination Section */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          {/* Heading */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-serif text-gray-900 mb-4">
              Top Destination
            </h2>
            <p className="text-gray-500 font-light leading-relaxed text-base sm:text-lg">
              Lorem ipsum dolor sit amet, consectetur adipisicing elit. In dolor, iusto doloremque quo odio repudiandae sunt eveniet? Enim facilis laborum voluptate id porro, culpa maiores quis, blanditiis laboriosam alias. Sed.
            </p>
          </div>

          {/* 4-Column Destination Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {destinations.map((dest) => (
              <div key={dest.title} className="group">
                <div className="overflow-hidden mb-4 shadow-sm h-52">
                  <img
                    src={dest.image}
                    alt={dest.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="text-xl font-serif text-gray-900 group-hover:text-[#65c0ba] transition mb-1.5">
                  <a href="#destination">{dest.title}</a>
                </h3>
                <div className="flex items-center justify-between text-xs">
                  {/* Teal Star Icons */}
                  <div className="flex items-center gap-0.5 text-[#65c0ba]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= Math.floor(dest.rating)
                            ? 'fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-gray-400 italic">{dest.reviews}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}