import type { ReactNode } from "react";
import { Link } from "react-router";

// The CMS accepts text, not HTML. Render only the markup offered by the editor.
function inline(text: string) {
  const parts = text.split(/(\[[^\[\]\n]+\]\([^\s)]+\)|\*\*[^*\n]+\*\*)/g);
  return parts.map((part, key) => {
    if (key % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={key}>{part.slice(2, -2)}</strong>;
    const end = part.indexOf("](");
    const label = part.slice(1, end);
    const url = part.slice(end + 2, -1);
    const style = "text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4";
    if (/^https?:\/\/[^/\\]/i.test(url)) {
      return <a key={key} href={url} target="_blank" rel="noopener noreferrer" className={style}>{label}</a>;
    }
    if (/^\/(?![\\/])/.test(url)) return <Link key={key} to={url} className={style}>{label}</Link>;
    return label;
  });
}

function cells(line: string) {
  if (!line.includes("|")) return [];
  return line.replace(/^\||(?<!\\)\|$/g, "").split(/(?<!\\)\|/).map((cell) => cell.trim().replaceAll("\\|", "|"));
}

function tableAt(lines: string[], start: number) {
  const columns = cells(lines[start]);
  if (columns.length < 2) return;
  const rule = cells(lines[start + 1] ?? "");
  if (rule.length !== columns.length || !rule.every((cell) => /^:?-{3,}:?$/.test(cell))) return;
  const rows: string[][] = [];
  for (let i = start + 2; i < lines.length; i++) {
    const row = cells(lines[i]);
    if (row.length !== columns.length) break;
    rows.push(row);
  }
  if (rows.length) return { columns, rows };
}

const question = /^(?:[-*]\s+)?\*\*([^*]+\?)\*\*\s+(.+)$/;
const bullet = /^[-*]\s+(.+)$/;
const numbered = /^\d+\.\s+(.+)$/;

export function InsightBody({ text, heading }: { text: string; heading: string }) {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const blocks: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const start = i;
    const line = lines[i];
    if (!line) { i++; continue; }
    const table = tableAt(lines, i);
    if (table) {
      const { columns, rows } = table;
      blocks.push(
        <div key={i} role="region" aria-label={heading} tabIndex={0}
          className="max-w-full overflow-x-auto rounded-xl border border-white/15 focus-visible:outline-2 focus-visible:outline-blue-400">
          <table className="w-full text-left text-base tabular-nums leading-relaxed [&_th]:p-3 [&_td]:p-3 [&_td]:min-w-40 [&_tr]:align-top [&_th:first-child]:sticky [&_th:first-child]:left-0 [&_th:first-child]:w-36 [&_th:first-child]:min-w-28 [&_th:first-child]:max-w-40">
            <caption className="sr-only">{heading}</caption>
            <thead className="bg-slate-900 text-white">
              <tr>{columns.map((col, j) => (
                <th key={j} scope="col" className="bg-slate-900 font-semibold">{inline(col)}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-neutral-950">
              {rows.map(([label, ...values], j) => (
                <tr key={j}>
                  <th scope="row" className="bg-neutral-900 font-semibold text-white">{inline(label)}</th>
                  {values.map((cell, k) => <td key={k}>{inline(cell)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      i += rows.length + 2;
    } else if (question.test(line)) {
      const entries = [];
      let match;
      while (i < lines.length && (match = question.exec(lines[i]))) {
        entries.push(
          <div key={i} className="space-y-1">
            <dt className="font-semibold text-white">{inline(match[1])}</dt>
            <dd>{inline(match[2])}</dd>
          </div>,
        );
        i++;
      }
      blocks.push(<dl key={start} className="space-y-5">{entries}</dl>);
    } else if (bullet.test(line) || numbered.test(line)) {
      const ordered = numbered.test(line);
      const pattern = ordered ? numbered : bullet;
      const items = [];
      let match;
      while (i < lines.length && !question.test(lines[i]) && (match = pattern.exec(lines[i]))) {
        items.push(<li key={i}>{inline(match[1])}</li>);
        i++;
      }
      blocks.push(ordered
        ? <ol key={start} start={parseInt(line, 10)} className="list-decimal space-y-2 pl-6">{items}</ol>
        : <ul key={start} className="list-disc space-y-2 pl-6">{items}</ul>);
    } else {
      i++;
      while (lines[i] && !question.test(lines[i]) && !bullet.test(lines[i]) &&
        !numbered.test(lines[i]) && !tableAt(lines, i)) i++;
      blocks.push(<p key={start} className="whitespace-pre-line">{inline(lines.slice(start, i).join("\n"))}</p>);
    }
  }
  return <div className="min-w-0 space-y-5 pt-1 font-barlow text-base leading-relaxed text-gray-300 [overflow-wrap:anywhere] md:text-lg">{blocks}</div>;
}
