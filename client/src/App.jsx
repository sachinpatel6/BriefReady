import { useState } from 'react';
import Header from './components/Header.jsx';
import RequestInput from './components/RequestInput.jsx';
import ResultsView from './components/ResultsView.jsx';
import { EXAMPLE_REQUEST, MAX_REQUEST_LENGTH } from './data/exampleRequest.js';

export default function App() {
  const [requestText, setRequestText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  function handleTryExample() {
    setRequestText(EXAMPLE_REQUEST);
    setError('');
  }

  function handleClear() {
    setRequestText('');
    setError('');
    setResult(null);
  }

  async function handleAnalyze(event) {
    event.preventDefault();
    if (loading) return;

    const trimmed = requestText.trim();
    if (!trimmed) {
      setError('Please paste a client project request before analyzing.');
      return;
    }

    if (trimmed.length > MAX_REQUEST_LENGTH) {
      setError(
        `Request is too long (${trimmed.length.toLocaleString()} characters). Please keep it under ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`
      );
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: trimmed }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error || 'Could not analyse the request. Please try again.');
        return;
      }

      setResult(data);
    } catch {
      setError('Could not connect to the server. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <RequestInput
          value={requestText}
          onChange={setRequestText}
          onSubmit={handleAnalyze}
          onTryExample={handleTryExample}
          onClear={handleClear}
          loading={loading}
          error={error}
        />

        {result && <ResultsView result={result} />}
      </main>
    </div>
  );
}
