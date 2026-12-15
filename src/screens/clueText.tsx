/**
 * Renders **highlighted** key clues inside witness quotes and forensic notes.
 */
export function renderNarrativeClue(text: string, highlight = true) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return highlight ? (
        <strong key={i} className="clue-key">
          {inner}
        </strong>
      ) : (
        <span key={i}>{inner}</span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
