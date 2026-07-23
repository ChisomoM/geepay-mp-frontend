import { useState } from 'react';
import { QrCodeDisplay } from '@/components/storefront/QrCodeDisplay';
import { storeHomePath } from '@/lib/storeRouting';
import type { Table } from '@/types/table';

function buildTableUrl(store: { slug?: string } | undefined, table: Table) {
  const path = storeHomePath(store?.slug);
  return `${window.location.origin}${path}?table=${table.table_number}`;
}

export function TableQrCard({ store, table }: { store: any; table: Table }) {
  const [copied, setCopied] = useState(false);
  const url = buildTableUrl(store, table);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-cream-dark bg-white p-4 text-center print:break-inside-avoid">
      <p className="text-sm font-semibold text-charcoal">{table.label ?? `Table ${table.table_number}`}</p>
      <QrCodeDisplay text={url} moduleSize={4} />
      <div className="flex gap-2 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full border border-cream-dark px-3 py-1 text-xs font-medium text-forest-muted hover:border-forest hover:text-forest"
        >
          Print
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-full border border-cream-dark px-3 py-1 text-xs font-medium text-forest-muted hover:border-forest hover:text-forest"
        >
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>
    </div>
  );
}

export default TableQrCard;
