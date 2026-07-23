import { useMemo } from 'react';
import { generateQrMatrix } from '@/lib/qrCode';

export function QrCodeDisplay({ text, moduleSize = 5, margin = 4, className = '' }) {
  const { matrix, dim, overflow } = useMemo(() => {
    if (!text) return { matrix: null, dim: 0, overflow: false };
    try {
      const m = generateQrMatrix(text);
      const n = m.length;
      const size = (n + margin * 2) * moduleSize;
      return { matrix: m, dim: size, overflow: false };
    } catch {
      return { matrix: null, dim: 0, overflow: true };
    }
  }, [text, moduleSize, margin]);

  if (overflow) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-cream-dark bg-cream/60 p-4 text-center ${className}`}>
        <p className="text-xs text-forest-muted">QR code too long to render. Use the link below instead.</p>
      </div>
    );
  }

  if (!matrix) return null;

  const n = matrix.length;
  const rects = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c] === 1) {
        rects.push(
          <rect
            key={`${r}-${c}`}
            x={(c + margin) * moduleSize}
            y={(r + margin) * moduleSize}
            width={moduleSize}
            height={moduleSize}
          />,
        );
      }
    }
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${dim} ${dim}`}
      width={dim}
      height={dim}
      role="img"
      aria-label="Payment QR code"
      className={className}
    >
      <rect width="100%" height="100%" fill="#ffffff" />
      <g fill="#000000">{rects}</g>
    </svg>
  );
}
