import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useCart } from '@/lib/context/useCart';
import { storefrontApi } from '@/lib/api/services';
import { resolveStoreSlug } from '@/lib/storeRouting';
import { useAsync } from '@/hooks/useAsync';
import { useMarketplaceCapabilities } from '@/hooks/useMarketplaceCapabilities';
import { getStoreTheme } from '@/lib/utils';
import { DEFAULT_CURRENCY } from '@/lib/locale';
import { StoreNavbar } from '@/components/storefront/landing/StoreNavbar';
import { HeroSection } from '@/components/storefront/landing/HeroSection';
import { BestsellingSection } from '@/components/storefront/landing/BestsellingSection';
import { BrandBanner } from '@/components/storefront/landing/BrandBanner';
import { FeaturePills } from '@/components/storefront/landing/FeaturePills';
import { CategoryGrid } from '@/components/storefront/landing/CategoryGrid';
import { ShopGrid } from '@/components/storefront/landing/ShopGrid';
import { MenuCategoryBrowser } from '@/components/storefront/landing/MenuCategoryBrowser';
import { BestSellersPreview } from '@/components/storefront/landing/BestSellersPreview';
import { StoreFooter } from '@/components/storefront/landing/StoreFooter';
import { CartSlideOver } from '@/components/storefront/CartSlideOver';
import { Skeleton } from '@/components/common/Skeleton';
import { ErrorState } from '@/components/common/ErrorState';

export default function StorefrontPage() {
  const { store_slug: storeSlugParam } = useParams();
  const [searchParams] = useSearchParams();
  const tableParam = searchParams.get('table');
  const { initStore, addItem, store } = useCart();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: allStores } = useAsync(() => storefrontApi.listStores(), []);

  const {
    data: storeData,
    loading: storeLoading,
    error: storeError,
    retry: retryStore,
  } = useAsync(async () => {
    const slug = await resolveStoreSlug(storeSlugParam);
    return storefrontApi.getStoreBySlug(slug);
  }, [storeSlugParam]);

  const storeId = storeData?.id;

  const {
    data: products,
    loading: productsLoading,
    error: productsError,
    retry: retryProducts,
  } = useAsync(
    () => (storeId ? storefrontApi.listProducts(storeId) : Promise.resolve([])),
    [storeId],
  );

  useEffect(() => {
    if (storeData) initStore(storeData);
  }, [storeData, initStore]);

  const { primary: brandColor } = getStoreTheme(store ?? storeData);
  const currency = storeData?.currency ?? DEFAULT_CURRENCY;
  const capabilities = useMarketplaceCapabilities(storeData);

  if (storeLoading) {
    return (
      <div className="min-h-screen bg-cream">
        <Skeleton className="h-20 w-full" />
        <div className="p-4 lg:p-8">
          <Skeleton className="mb-8 h-80 w-full rounded-3xl" />
          <Skeleton className="h-8 w-64" />
        </div>
      </div>
    );
  }

  if (storeError || !storeData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-4">
        <ErrorState
          error={storeError ?? new Error('Store could not be loaded')}
          onRetry={retryStore}
          title="Store not found"
        />
      </div>
    );
  }

  return (
    <div id="top" className="min-h-screen bg-cream">
      <StoreNavbar store={storeData} onSearch={setSearchQuery} />

      {capabilities.isFood && tableParam && (
        <div className="bg-forest px-4 py-2 text-center text-sm font-medium text-cream">
          Ordering for Table {tableParam}
        </div>
      )}

      <HeroSection store={storeData} />

      <BestsellingSection
        products={products}
        currency={currency}
        onAdd={addItem}
        loading={productsLoading}
        error={productsError}
        onRetry={retryProducts}
        searchQuery={searchQuery}
      />

      <BrandBanner storeName={storeData.name ?? 'Our Store'} />

      <FeaturePills />

      <CategoryGrid
        stores={allStores ?? []}
        currentStoreId={storeData.id}
        products={products}
      />

      <section id="shop" className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-forest-muted">
            {capabilities.isFood ? 'Our Menu' : 'Full Collection'}
          </p>
          <h2 className="mt-2 font-serif text-3xl text-charcoal sm:text-4xl">
            {capabilities.isFood ? (
              <>Explore the <em className="not-italic text-forest">Menu</em></>
            ) : (
              <>Shop <em className="not-italic text-forest">All Products</em></>
            )}
          </h2>
        </div>
        {capabilities.isFood ? (
          productsLoading || productsError ? (
            <ShopGrid
              products={products}
              currency={currency}
              onAdd={addItem}
              loading={productsLoading}
              error={productsError}
              onRetry={retryProducts}
              searchQuery={searchQuery}
            />
          ) : (
            <MenuCategoryBrowser
              storeId={storeId}
              products={products}
              currency={currency}
              onAdd={addItem}
              searchQuery={searchQuery}
            />
          )
        ) : (
          <ShopGrid
            products={products}
            currency={currency}
            onAdd={addItem}
            loading={productsLoading}
            error={productsError}
            onRetry={retryProducts}
            searchQuery={searchQuery}
          />
        )}
      </section>

      <BestSellersPreview products={products} currency={currency} onAdd={addItem} />

      <StoreFooter store={storeData} />

      <CartSlideOver
        storeSlugParam={storeSlugParam}
        brandColor={brandColor}
        currency={currency}
        tableParam={tableParam}
      />
    </div>
  );
}
