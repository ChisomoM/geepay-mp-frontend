const BANNER_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80';

export function BrandBanner({ storeName }) {
  return (
    <section id="about" className="relative mx-4 my-8 overflow-hidden rounded-3xl lg:mx-8">
      <img
        src={BANNER_IMAGE}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
        decoding="async"
      />
      <div className="absolute inset-0 bg-forest-dark/55" />
      <div className="relative px-6 py-20 text-center sm:px-12 sm:py-28 lg:px-20">
        <p className="mx-auto max-w-3xl font-serif text-xl leading-relaxed text-white sm:text-2xl lg:text-3xl">
          We craft <em className="not-italic">essentials</em> you can trust for years to come — through
          everyday moments and <em className="not-italic">evolving lifestyles</em>. Each piece from{' '}
          {storeName} is thoughtfully made with sustainable materials.
        </p>
      </div>
    </section>
  );
}
