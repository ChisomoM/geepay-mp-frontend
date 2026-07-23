import { useState, useEffect } from 'react';
import { ProductVariantSelector } from '../variants/ProductVariantSelector';
import { ModifierGroupSelector } from '../variants/ModifierGroupSelector';
import { Modal } from '@/components/shared/Modal';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/context/useCart';
import { storefrontApi } from '@/lib/api/services';
import { isFoodStore } from '@/lib/workflows';

/**
 * Storefront add-to-cart with optional variant picker modal.
 * For food stores, also fetches per-product modifier groups (add-ons) and
 * a per-item notes field — falls through to plain behavior for everything else.
 */
export function AddToCartButton({ product, onAdd, currency: _currency, className = '', disabled = false }) {
  const { store, storeId } = useCart();
  const hasVariants = (product?.variants?.length ?? 0) > 0;
  const isFood = isFoodStore(store);
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState(null);
  const [modifierGroups, setModifierGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [modifierSelection, setModifierSelection] = useState({ selection: {}, modifiers: [], priceDelta: 0, valid: true });
  const [itemNotes, setItemNotes] = useState('');

  useEffect(() => {
    if (!open || !isFood || !storeId || !product?.id) return;
    let cancelled = false;
    setGroupsLoading(true);
    storefrontApi
      .listModifierGroups(storeId, product.id, product.name)
      .then((groups) => {
        if (!cancelled) setModifierGroups(groups);
      })
      .finally(() => {
        if (!cancelled) setGroupsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, isFood, storeId, product?.id, product?.name]);

  const handleDirectAdd = () => {
    if (hasVariants || isFood) {
      setOpen(true);
      return;
    }
    onAdd(product, 1);
  };

  const handleConfirm = () => {
    onAdd(product, 1, {
      variant: selection?.variant,
      variantId: selection?.variantId,
      attributes: selection?.attributes,
      unitPrice: selection?.unitPrice,
      modifiers: modifierSelection.modifiers,
      modifierSelection: modifierSelection.selection,
      itemNotes: itemNotes.trim() || undefined,
    });
    setOpen(false);
    setSelection(null);
    setItemNotes('');
  };

  const confirmDisabled =
    (hasVariants && !selection?.variantId && !selection?.variant) ||
    groupsLoading ||
    (modifierGroups.length > 0 && !modifierSelection.valid);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={handleDirectAdd}
        className={className}
      >
        Cart
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Select options — ${product.name}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleConfirm} disabled={confirmDisabled}>
              Add to cart
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {hasVariants && <ProductVariantSelector product={product} onChange={setSelection} />}
          {isFood && groupsLoading && <p className="text-xs text-forest-muted">Loading options…</p>}
          {isFood && modifierGroups.length > 0 && (
            <ModifierGroupSelector groups={modifierGroups} onChange={setModifierSelection} />
          )}
          {isFood && (
            <div>
              <label className="mb-1 block text-xs font-medium text-forest-muted">Special instructions</label>
              <textarea
                value={itemNotes}
                onChange={(e) => setItemNotes(e.target.value)}
                rows={2}
                placeholder="e.g. no onions"
                className="field-input w-full"
              />
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}

export default AddToCartButton;
