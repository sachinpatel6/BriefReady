const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };
const TBC = 'To be confirmed';

export function linesToArray(text) {
  const items = String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  return items.length > 0 ? items : [TBC];
}

export function formatBriefForCopy(brief) {
  const valueOrTbc = (text) => {
    const trimmed = String(text || '').trim();
    return trimmed.length > 0 ? trimmed : TBC;
  };

  const formatList = (text) =>
    linesToArray(text)
      .map((item) => `- ${item}`)
      .join('\n');

  return [
    'PROJECT BRIEF',
    '',
    'Overview:',
    valueOrTbc(brief.overview),
    '',
    'Features:',
    formatList(brief.featuresText),
    '',
    'Deliverables:',
    formatList(brief.deliverablesText),
    '',
    'Constraints:',
    valueOrTbc(brief.constraints),
    '',
    'Dates:',
    valueOrTbc(brief.dates),
    '',
    'Responsibilities:',
    valueOrTbc(brief.responsibilities),
  ].join('\n');
}

export function formatChecklistForCopy(checklist) {
  const items = checklist.filter((entry) => entry.item.trim().length > 0);
  if (items.length === 0) {
    return 'DELIVERABLES CHECKLIST\nNo confirmed deliverables yet.';
  }

  const lines = items.map((entry) => `[${entry.checked ? 'x' : ' '}] ${entry.item.trim()}`);
  return ['DELIVERABLES CHECKLIST', '', ...lines].join('\n');
}

export function formatQuestionsForCopy(questions) {
  const items = questions
    .filter((entry) => entry.question.trim().length > 0)
    .sort((a, b) => (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99));

  if (items.length === 0) {
    return 'QUESTIONS FOR THE CLIENT\nNo questions listed.';
  }

  const lines = items.map((entry, idx) => {
    const reason = entry.reason.trim();
    return reason
      ? `${idx + 1}. [${entry.priority}] ${entry.question.trim()}\n   Why: ${reason}`
      : `${idx + 1}. [${entry.priority}] ${entry.question.trim()}`;
  });

  return ['QUESTIONS FOR THE CLIENT', '', ...lines].join('\n');
}

export async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback for non-secure HTTP origins (e.g. local LAN testing on mobile).
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Clipboard copy failed.');
  }
}
