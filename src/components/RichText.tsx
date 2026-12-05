const LABELS = ['Clarify', 'Hypotheses', 'Diagnostics', 'Fix', 'Prevention', 'Output', 'Bug', 'Approach', 'Answer'];

function inline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    return <span key={index}>{part}</span>;
  });
}

function LabelLine({ line }: { line: string }) {
  const plain = line.replace(/\*\*/g, '').trim();
  const label = LABELS.find((item) => plain.startsWith(`${item}:`));
  if (!label) return <>{inline(line)}</>;
  const rest = plain.slice(label.length + 1).trim();
  return (
    <>
      <span className="kicker mr-2">{label}</span>
      {inline(rest)}
    </>
  );
}

export function RichText({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  return (
    <div className="prose-block space-y-4 text-[15.5px]">
      {blocks.map((block, blockIndex) => {
        const lines = block.split('\n');
        const chunks: Array<{ kind: 'prose' | 'list'; lines: string[] }> = [];
        for (const line of lines) {
          const list = line.trim().startsWith('- ');
          const kind = list ? 'list' : 'prose';
          const last = chunks[chunks.length - 1];
          if (last?.kind === kind) last.lines.push(line);
          else chunks.push({ kind, lines: [line] });
        }
        return (
          <div key={blockIndex} className="space-y-2">
            {chunks.map((chunk, chunkIndex) =>
              chunk.kind === 'list' ? (
                <ul key={chunkIndex} className="list-disc space-y-1 pl-5">
                  {chunk.lines.map((line, lineIndex) => (
                    <li key={lineIndex}>{inline(line.trim().replace(/^- /, ''))}</li>
                  ))}
                </ul>
              ) : (
                <p key={chunkIndex}>
                  {chunk.lines.map((line, lineIndex) => (
                    <span key={lineIndex}>
                      {lineIndex === 0 ? <LabelLine line={line} /> : inline(line)}
                      {lineIndex < chunk.lines.length - 1 ? <br /> : null}
                    </span>
                  ))}
                </p>
              ),
            )}
          </div>
        );
      })}
    </div>
  );
}

export function FollowUps({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const splitAt = item.indexOf(' — ');
        if (splitAt === -1) return <li key={item}>{item}</li>;
        return (
          <li key={item}>
            <span className="font-semibold">{item.slice(0, splitAt)}</span>
            <span className="text-muted"> — {item.slice(splitAt + 3)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function CodeBlock({ code, language }: { code: string; language?: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* Clipboard can be unavailable in locked-down browsers. */
    }
  }
  return (
    <div className="overflow-hidden rounded-[0.9rem] border border-line">
      <div className="flex items-center justify-between bg-[#292524] px-3 py-2 text-xs text-[#e7e5e4]">
        <span className="font-mono uppercase tracking-wide">{language || 'code'}</span>
        <button type="button" className="font-semibold" onClick={() => void copy()}>
          Copy
        </button>
      </div>
      <pre>{code}</pre>
    </div>
  );
}
