import heroImg from '../assets/hero.png';

export default function SubPageHero({ title, subtitle }) {
  return (
    <section
      className="relative h-[60vh] min-h-[400px] w-full bg-cover bg-center flex items-center justify-center text-center text-white"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      <div className="absolute inset-0 bg-black/40"></div>
      <div className="relative z-10 max-w-3xl px-6">
        <h1 className="text-4xl sm:text-6xl font-serif mb-4 tracking-wide">
          {title}
        </h1>
        <p className="text-lg sm:text-xl font-light text-white/90">
          {subtitle}
        </p>
      </div>
    </section>
  );
}