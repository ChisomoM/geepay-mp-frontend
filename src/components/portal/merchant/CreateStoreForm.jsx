import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ownerApi, storefrontApi } from '../../../services/api';
import { slugify } from '../../../utils/multipart';
import { DEFAULT_CURRENCY } from '../../../utils/locale';
import { CURRENCY_OPTIONS } from '../../onboarding/onboardingConfig';
import { FormField, SelectField } from '../../onboarding/OnboardingFields';
import { ErrorState } from '../../common/ErrorState';
import { useMarketplace } from '../../../context/MarketplaceContext';
import { useAsync } from '../../../hooks/useAsync';
import {
  FALLBACK_STORE_TYPES,
  normalizeStoreTypes,
  canCreateStore,
} from '../../../utils/storeConfig';

const INITIAL_FORM = {
  merchant_id: '',
  name: '',
  slug: '',
  branch_name: '',
  description: '',
  store_type: 'BARBERSHOP',
  ussd_code: '',
  currency: DEFAULT_CURRENCY,
};

export function CreateStoreForm({ onSuccess, compact = false }) {
  const { memberships, refreshStores, memberRole } = useMarketplace();
  const { data: typesData } = useAsync(() => storefrontApi.listStoreTypes().catch(() => null), []);
  const storeTypes = normalizeStoreTypes(typesData).length
    ? normalizeStoreTypes(typesData)
    : FALLBACK_STORE_TYPES;

  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const eligibleMemberships = memberships.filter((m) =>
    canCreateStore(m.role),
  );

  useEffect(() => {
    const defaultMerchant =
      eligibleMemberships[0]?.merchant_id ?? memberships[0]?.merchant_id ?? '';
    if (defaultMerchant && !form.merchant_id) {
      setForm((f) => ({ ...f, merchant_id: defaultMerchant }));
    }
  }, [memberships, eligibleMemberships, form.merchant_id]);

  const setField = (key) => (value) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === 'name') {
        const base = slugify(value);
        if (!f.slug || f.slug === slugify(f.name)) {
          next.slug = base ? `${base}-${Date.now().toString(36).slice(-4)}` : '';
        }
        if (!f.branch_name) next.branch_name = value;
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        merchant_id: form.merchant_id,
        name: form.name.trim(),
        slug: form.slug.trim(),
        branch_name: form.branch_name.trim() || form.name.trim(),
        description: form.description.trim(),
        store_type: form.store_type,
        ussd_code: form.ussd_code.trim(),
        currency: form.currency,
      };
      const store = await ownerApi.createStore(payload);
      if (imageFile && store?.id) {
        await ownerApi.uploadStoreImage(store.id, imageFile).catch(() => null);
      }
      await refreshStores();
      setForm(INITIAL_FORM);
      setImageFile(null);
      onSuccess?.(store);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!canCreateStore(memberRole) && memberships.length > 0) {
    return (
      <div className="dashboard-card">
        <p className="text-sm text-forest-muted">
          Your role ({memberRole ?? 'viewer'}) does not allow creating stores. Contact your business
          owner or admin for manager access.
        </p>
      </div>
    );
  }

  const wrapperClass = compact ? 'space-y-4' : 'dashboard-card space-y-5';

  return (
    <form onSubmit={handleSubmit} className={wrapperClass}>
      {!compact && (
        <div>
          <h2 className="text-lg font-semibold text-charcoal">New store / branch</h2>
          <p className="mt-1 text-sm text-forest-muted">
            Add a storefront branch under your business. USSD and slug must be unique on the platform.
          </p>
        </div>
      )}

      {eligibleMemberships.length > 1 && (
        <SelectField
          label="Business"
          id="merchant_id"
          required
          value={form.merchant_id}
          onChange={setField('merchant_id')}
          options={eligibleMemberships.map((m) => ({
            value: m.merchant_id,
            label: m.trading_name ?? m.legal_name ?? m.merchant_id,
          }))}
        />
      )}

      <FormField
        label="Store name"
        id="name"
        required
        value={form.name}
        onChange={setField('name')}
        placeholder="Mulenga Barbershop — Kabulonga"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Branch name"
          id="branch_name"
          value={form.branch_name}
          onChange={setField('branch_name')}
          placeholder="Kabulonga"
        />
        <FormField
          label="URL slug"
          id="slug"
          required
          value={form.slug}
          onChange={setField('slug')}
          hint={`geepay.com/store/${form.slug || 'your-store'}`}
        />
      </div>

      <SelectField
        label="Business type"
        id="store_type"
        required
        value={form.store_type}
        onChange={setField('store_type')}
        options={storeTypes.map((t) => ({ value: t.value, label: t.label }))}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="USSD code"
          id="ussd_code"
          required
          value={form.ussd_code}
          onChange={setField('ussd_code')}
          placeholder="115"
          hint="Short code for *USSD# payments"
        />
        <SelectField
          label="Currency"
          id="currency"
          value={form.currency}
          onChange={setField('currency')}
          options={CURRENCY_OPTIONS}
        />
      </div>

      <FormField
        label="Description"
        id="description"
        value={form.description}
        onChange={setField('description')}
        placeholder="Brief description for customers"
      />

      <div>
        <label htmlFor="store_image" className="mb-1.5 block text-sm font-medium text-charcoal">
          Store image <span className="font-normal text-forest-muted">(optional)</span>
        </label>
        <input
          id="store_image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-forest-muted file:mr-3 file:rounded-lg file:border-0 file:bg-cream file:px-3 file:py-2 file:text-sm file:font-medium file:text-forest hover:file:bg-sage"
        />
        <p className="mt-1 text-xs text-forest-muted">JPEG, PNG or WebP · max 5 MB</p>
      </div>

      {error && <ErrorState error={error} title="Could not create store" />}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="auth-sign-in-btn rounded-xl px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {submitting ? 'Creating…' : 'Create store'}
        </button>
        {!compact && (
          <Link
            to="/portal/owner/stores"
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-forest-muted hover:bg-cream"
          >
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}

export default CreateStoreForm;
