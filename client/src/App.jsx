import { useState } from 'react';
import Header from './components/Header.jsx';
import RequestInput from './components/RequestInput.jsx';
import ResultsView from './components/ResultsView.jsx';
import { EXAMPLE_REQUEST, MAX_REQUEST_LENGTH } from './data/exampleRequest.js';

function createEditableBrief(brief) {
  return {
    overview: brief.overview,
    featuresText: brief.features.join('\n'),
    deliverablesText: brief.deliverables.join('\n'),
    constraints: brief.constraints,
    dates: brief.dates,
    responsibilities: brief.responsibilities,
  };
}

function createEditableChecklist(list) {
  return list.map((entry) => ({
    id: crypto.randomUUID(),
    item: entry.item,
    checked: false,
    custom: false,
    sourceQuote: entry.sourceQuote,
    quoteVerified: entry.quoteVerified,
  }));
}

function createEditableQuestions(list) {
  return list.map((entry) => ({
    id: crypto.randomUUID(),
    priority: entry.priority,
    question: entry.question,
    reason: entry.reason,
  }));
}

export default function App() {
  const [requestText, setRequestText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const [editedBrief, setEditedBrief] = useState(null);
  const [editedChecklist, setEditedChecklist] = useState([]);
  const [editedQuestions, setEditedQuestions] = useState([]);
  const [hasEdits, setHasEdits] = useState(false);
  const [overwritePrompt, setOverwritePrompt] = useState(null); // null | 'analyze' | 'clear'

  function handleTryExample() {
    setRequestText(EXAMPLE_REQUEST);
    setError('');
  }

  function clearAll() {
    setRequestText('');
    setError('');
    setResult(null);
    setEditedBrief(null);
    setEditedChecklist([]);
    setEditedQuestions([]);
    setHasEdits(false);
    setOverwritePrompt(null);
  }

  function handleClear() {
    if (hasEdits) {
      setOverwritePrompt('clear');
      return;
    }
    clearAll();
  }

  function handleBriefChange(nextBrief) {
    setEditedBrief(nextBrief);
    setHasEdits(true);
  }

  function handleChecklistChange(nextChecklist) {
    setEditedChecklist(nextChecklist);
    setHasEdits(true);
  }

  function handleQuestionsChange(nextQuestions) {
    setEditedQuestions(nextQuestions);
    setHasEdits(true);
  }

  async function runAnalysis() {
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

    setOverwritePrompt(null);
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
      setEditedBrief(createEditableBrief(data.brief));
      setEditedChecklist(createEditableChecklist(data.deliverablesChecklist));
      setEditedQuestions(createEditableQuestions(data.questions));
      setHasEdits(false);
    } catch {
      setError('Could not connect to the server. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleAnalyze(event) {
    event.preventDefault();
    if (loading) return;

    if (hasEdits) {
      setOverwritePrompt('analyze');
      return;
    }

    runAnalysis();
  }

  function handleConfirmOverwrite() {
    if (overwritePrompt === 'clear') {
      clearAll();
      return;
    }
    if (overwritePrompt === 'analyze') {
      runAnalysis();
    }
  }

  return (
    <div className="relative min-h-screen text-slate-900">
      {/* Full-bleed background image with light overlay so text stays readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/bg.jpg')" }}
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-slate-50/82" />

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
          overwritePrompt={overwritePrompt}
          onConfirmOverwrite={handleConfirmOverwrite}
          onCancelOverwrite={() => setOverwritePrompt(null)}
        />

        {result && editedBrief && (
          <ResultsView
            result={result}
            brief={editedBrief}
            onBriefChange={handleBriefChange}
            checklist={editedChecklist}
            onChecklistChange={handleChecklistChange}
            questions={editedQuestions}
            onQuestionsChange={handleQuestionsChange}
            hasEdits={hasEdits}
          />
        )}
      </main>
    </div>
  );
}
