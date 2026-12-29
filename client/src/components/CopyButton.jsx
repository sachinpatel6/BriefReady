import { useEffect, useRef, useState } from 'react';
import { copyTextToClipboard } from '../utils/formatCopy.js';

export default function CopyButton({ label, getText }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'copied' | 'error'
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      await copyTextToClipboard(getText());
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    timerRef.current = setTimeout(() => setStatus('idle'), 2000);
  }

  const buttonText = status === 'copied' ? 'Copied' : status === 'error' ? 'Copy failed' : label;

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:text-sm ${
        status === 'copied'
          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
          : status === 'error'
            ? 'border-rose-300 bg-rose-50 text-rose-800'
            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      {buttonText}
    </button>
  );
}
