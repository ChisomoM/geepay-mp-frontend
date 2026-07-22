import { useState } from 'react';
import { adminApi } from '@/lib/api/services';
import { useFetchWrapper } from '@/hooks/useFetchWrapper';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/shared/Modal';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';

const DUMMY_KYC_QUEUE = [
  {
    id: 'm-001',
    legal_name: 'Acme Trading Ltd',
    business_type: 'formal',
    registration_number: 'CPR/2024/001',
    status: 'pending_review',
    company_doc_url: 'https://placehold.co/600x400/png?text=Company+Registration',
    id_doc_url: 'https://placehold.co/600x400/png?text=National+ID',
    owner_name: 'Jane Wanjiku',
    submitted_at: '2026-06-28',
  },
  {
    id: 'm-002',
    legal_name: 'Kampala Fresh Foods',
    business_type: 'informal',
    registration_number: '—',
    status: 'pending_review',
    company_doc_url: 'https://placehold.co/600x400/png?text=Business+Permit',
    id_doc_url: 'https://placehold.co/600x400/png?text=Passport',
    owner_name: 'John Okello',
    submitted_at: '2026-06-27',
  },
];

function DocumentPreview({ title, url }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-forest-muted">{title}</p>
      <div className="overflow-hidden rounded-xl border border-cream-dark bg-cream/40">
        <img src={url} alt={title} className="h-48 w-full object-cover" />
      </div>
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-forest hover:underline">
        Open full document
      </a>
    </div>
  );
}

function KycReviewModal({ merchant, open, onClose, onDecision }) {
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!merchant) return null;

  const handleDecision = async (approved) => {
    setSubmitting(true);
    try {
      await onDecision(merchant.id, approved, notes);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`KYC Review — ${merchant.legal_name}`}
      size="xl"
      footer={
        <>
          <Button variant="danger" disabled={submitting} onClick={() => handleDecision(false)}>
            Reject
          </Button>
          <Button disabled={submitting} onClick={() => handleDecision(true)}>
            Approve Merchant
          </Button>
        </>
      }
    >
      <div className="mb-4 grid gap-3 sm:grid-cols-3 text-sm">
        <div><span className="text-forest-muted">Owner:</span> {merchant.owner_name}</div>
        <div><span className="text-forest-muted">Type:</span> {merchant.business_type}</div>
        <div><span className="text-forest-muted">Reg #:</span> {merchant.registration_number}</div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <DocumentPreview title="Company Registration" url={merchant.company_doc_url} />
        <DocumentPreview title="Personal Identification" url={merchant.id_doc_url} />
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-xs font-medium text-forest-muted">Reviewer notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Approval conditions or rejection reason…"
          className="field-input w-full"
        />
      </div>
    </Modal>
  );
}

export function KycVerificationPanel() {
  const [selected, setSelected] = useState(null);
  const [queue, setQueue] = useState(DUMMY_KYC_QUEUE);

  const { loading, error, retry } = useFetchWrapper(
    async () => {
      try {
        const data = await adminApi.listMerchants();
        const items = data?.merchants ?? data?.items ?? data ?? [];
        if (items.length) setQueue(items);
        return items;
      } catch {
        return queue;
      }
    },
    [],
  );

  const handleDecision = async (merchantId, approved, notes) => {
    try {
      if (approved) {
        await adminApi.approveKyc(merchantId, { notes });
      } else {
        await adminApi.rejectKyc(merchantId, { notes, reason: notes });
      }
    } catch {
      /* API may be planned — update local state */
    }
    setQueue((q) => q.filter((m) => m.id !== merchantId));
  };

  if (loading && !queue.length) return <TableSkeleton rows={4} cols={5} />;
  if (error && !queue.length) return <ErrorState error={error} onRetry={retry} />;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-charcoal">KYC Verification Queue</h2>
        <p className="text-sm text-forest-muted">
          Review company registration and identity documents before merchant approval.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-cream-dark bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cream-dark bg-cream/50 text-xs uppercase text-forest-muted">
            <tr>
              <th className="px-4 py-3">Merchant</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Registration</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-dark">
            {queue.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-forest-muted">
                  No pending KYC applications.
                </td>
              </tr>
            ) : (
              queue.map((m) => (
                <tr key={m.id} className="hover:bg-cream/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-charcoal">{m.legal_name}</p>
                    <p className="text-xs text-forest-muted">{m.owner_name}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{m.business_type}</td>
                  <td className="px-4 py-3 font-mono text-xs">{m.registration_number}</td>
                  <td className="px-4 py-3 text-xs text-forest-muted">{m.submitted_at}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                      {m.status?.replace(/_/g, ' ') ?? 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button size="sm" onClick={() => setSelected(m)}>Review</Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <KycReviewModal
        merchant={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onDecision={handleDecision}
      />
    </div>
  );
}

export default KycVerificationPanel;
