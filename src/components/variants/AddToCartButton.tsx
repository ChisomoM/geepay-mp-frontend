import { useState } from 'react';
import { ProductVariantSelector } from '../variants/ProductVariantSelector';
import { Modal } from '@/components/shared/Modal';
import { Button } from '@/components/ui/button';

/**
 * Storefront add-to-cart with optional variant picker modal.
 */
export function AddToCartButton({ product, onAdd, currency: _currency, className = '', disabled = false }) {
  const hasVariants = (product?.variants?.length ?? 0) > 0;
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState(null);

  const handleDirectAdd = () => {
    if (hasVariants) {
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
    });
    setOpen(false);
  };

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
            <Button onClick={handleConfirm} disabled={hasVariants && !selection?.variantId && !selection?.variant}>
              Add to cart
            </Button>
          </>
        }
      >
        <ProductVariantSelector product={product} onChange={setSelection} />
      </Modal>
    </>
  );
}

export default AddToCartButton;
