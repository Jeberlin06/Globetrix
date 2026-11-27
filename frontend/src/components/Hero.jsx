import { Play } from 'lucide-react';
import heroImg from '../assets/hero.png'
export default function Hero() {
  const scrollToNextSection = () => {
    const nextSection = document.getElementById('welcome-section');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative h-screen min-h-[650px] w-full bg-cover bg-center flex items-center justify-center text-center text-white" style={{backgroundImage: `url(${heroImg})` }}>
      {/* Subtle Dark Overlay so white text pops */}
      <div className="absolute inset-0 bg-black/35"></div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-4xl px-6">
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif mb-6 tracking-wide drop-shadow-sm">
          Explore the World
        </h1>
        <p className="text-lg sm:text-xl md:text-2xl font-light text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed">
          Guided expeditions and unforgettable journeys into nature's greatest landscapes.
        </p>
        <a href="#welcome-section" onClick={(e) => {
            e.preventDefault();
            scrollToNextSection();
          }}
          className="inline-block border-2 border-white text-white uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold px-8 py-4 rounded hover:bg-white hover:text-gray-900 transition duration-300">
          START EXPLORING
        </a>
      </div>

      {/* Bottom Scroll Down Indicator */}
      <button onClick={scrollToNextSection} className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/80 hover:text-white transition cursor-pointer group">
        <Play className="w-3 h-3 fill-current rotate-90 group-hover:translate-y-1 transition-transform" />
        <span className="text-[11px] uppercase tracking-[0.25em] font-semibold">Scroll Down</span>
      </button>
    </section>
  );
}