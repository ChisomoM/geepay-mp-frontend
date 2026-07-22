export function StoreFooter({ store }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-cream-dark bg-cream-dark/40 px-4 py-12 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
        <p className="font-serif text-xl text-forest">{store.name}</p>
        <p className="text-center text-xs text-forest-muted sm:text-sm">
          © {year} {store.name}. Pay securely with Mobile Money via Geepay.
        </p>
        <div className="flex gap-6 text-xs font-medium text-forest-muted">
          <a href="#shop" className="hover:text-forest">Shop</a>
          <a href="#about" className="hover:text-forest">About</a>
          <a href="#categories" className="hover:text-forest">Categories</a>
          <a href="/login" className="hover:text-forest">Merchant login</a>
        </div>
      </div>
    </footer>
  );
}
