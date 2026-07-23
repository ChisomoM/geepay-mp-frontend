import { useMemo } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { storefrontApi } from '@/lib/api/services';
import { normalizeMenuCategoryList, normalizeProductList } from '@/lib/normalizeApi';
import { resolveProductCategory } from '@/lib/mockData/menuCategories.mock';
import { ProductCard } from './ProductCard';
import { ProductGridSkeleton } from '../../common/Skeleton';

const UNCATEGORIZED_KEY = '__uncategorized__';

/**
 * Food-store menu browsing grouped by menu category — replaces the flat
 * "Full Collection" grid for FOOD_BEVERAGE stores only. Non-food stores keep
 * the existing ShopGrid/CategoryGrid behavior untouched.
 */
export function MenuCategoryBrowser({ storeId, products, currency, onAdd, searchQuery = '' }) {
  const { data: categoryData, loading: categoriesLoading } = useAsync(
    () => (storeId ? storefrontApi.listMenuCategories(storeId) : Promise.resolve([])),
    [storeId],
  );
  const { data: assignmentMap } = useAsync(
    () => (storeId ? storefrontApi.getProductCategoryMap(storeId) : Promise.resolve({})),
    [storeId],
  );

  const categories = normalizeMenuCategoryList(categoryData);
  const assignments: Record<string, string> = assignmentMap ?? {};

  const productList = normalizeProductList(products);
  const filtered = searchQuery
    ? productList.filter(
        (p) =>
          p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : productList;

  const sections = useMemo(() => {
    const byCategory: Record<string, any[]> = {};
    filtered.forEach((product) => {
      const categoryId = resolveProductCategory(product, assignments) ?? UNCATEGORIZED_KEY;
      byCategory[categoryId] = byCategory[categoryId] ?? [];
      byCategory[categoryId].push(product);
    });

    const ordered = categories
      .filter((c) => byCategory[c.id]?.length)
      .map((c) => ({ id: c.id, name: c.name, products: byCategory[c.id] }));

    if (byCategory[UNCATEGORIZED_KEY]?.length) {
      ordered.push({ id: UNCATEGORIZED_KEY, name: 'Other', products: byCategory[UNCATEGORIZED_KEY] });
    }
    return ordered;
  }, [filtered, categories, assignments]);

  if (categoriesLoading) return <ProductGridSkeleton />;

  if (filtered.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-forest/20 py-16 text-center text-forest-muted">
        {searchQuery ? 'No menu items match your search.' : 'No menu items available yet.'}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <nav className="flex flex-wrap gap-2" aria-label="Menu categories">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#menu-${section.id}`}
            className="rounded-full border border-cream-dark bg-white px-3 py-1.5 text-xs font-medium text-forest-muted transition hover:border-forest hover:text-forest"
          >
            {section.name}
          </a>
        ))}
      </nav>

      {sections.map((section) => (
        <div key={section.id} id={`menu-${section.id}`}>
          <h3 className="mb-4 font-serif text-2xl text-charcoal">{section.name}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {section.products.map((product, index) => (
              <ProductCard key={product.id} product={product} currency={currency} onAdd={onAdd} index={index} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default MenuCategoryBrowser;
