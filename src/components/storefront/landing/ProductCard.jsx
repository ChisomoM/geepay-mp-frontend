import { formatCurrency } from '../../../utils/format';
import { AddToCartButton } from '../../variants/AddToCartButton';

const BADGES = ['Premium', 'New', 'Customer favorite', 'Bestseller'];
const SWATCH_SETS = [
  ['#1e3d32', '#8b9e8b', '#c4a882', '#e8e0d4'],
  ['#2d4a3e', '#6b8f71', '#d4c4a8', '#f0ebe3'],
  ['#3d5c50', '#a8b5a0', '#b8956b', '#faf6f0'],
  ['#152a22', '#7a9b7e', '#c9b896', '#ede8df'],
];

function getBadge(index) {
  return BADGES[index % BADGES.length];
}

function getSwatches(productId, index) {
  const seed = productId ? productId.charCodeAt(0) : index;
  return SWATCH_SETS[seed % SWATCH_SETS.length];
}

export function ProductCard({ product, currency, onAdd, index = 0 }) {
  const outOfStock = product.stock_quantity !== undefined && product.stock_quantity <= 0;
  const swatches = getSwatches(product.id, index);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-cream-dark/60 p-3 transition hover:shadow-lg sm:rounded-3xl sm:p-4">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-sage-light">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl opacity-30" aria-hidden="true">
            🌿
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-forest backdrop-blur-sm sm:text-xs">
          {getBadge(index)}
        </span>

        {outOfStock && (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-charcoal/75 py-1 text-center text-xs font-medium text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="mb-2 flex gap-1.5">
          {swatches.map((color) => (
            <span
              key={color}
              className="h-4 w-4 rounded-full border border-white/80 shadow-sm"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
          ))}
        </div>

        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-charcoal sm:text-[15px]">
          {product.description || product.name}
        </h3>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-base font-semibold text-charcoal sm:text-lg">
            {formatCurrency(product.price, currency)}
          </span>
          <AddToCartButton
            product={product}
            onAdd={onAdd}
            currency={currency}
            disabled={outOfStock}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          />
        </div>
      </div>
    </article>
  );
}
