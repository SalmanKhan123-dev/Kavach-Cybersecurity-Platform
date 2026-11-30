import { Fragment } from "react";

const INLINE_TOKEN_REGEX =
  /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|https?:\/\/[^\s)]+)/g;

function renderInlineMarkdown(text, keyPrefix) {
  if (!text) return null;

  const parts = text.split(INLINE_TOKEN_REGEX);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-bold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-cyan-700 dark:bg-slate-800 dark:text-cyan-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={key}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-cyan-500/60 underline-offset-2 text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
        >
          {part}
        </a>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function renderSecurityMarkdown(text) {
  if (!text) return null;

  const lines = text.split("\n");
  const elements = [];
  let listItems = [];
  let isOrdered = false;

  const flushList = () => {
    if (listItems.length === 0) return;

    const ListTag = isOrdered ? "ol" : "ul";
    const listClass = isOrdered
      ? "my-2 ml-5 list-decimal space-y-1.5 text-sm text-slate-700 dark:text-slate-300"
      : "my-2 ml-5 list-disc space-y-1.5 text-sm text-slate-700 dark:text-slate-300";

    elements.push(
      <ListTag key={`list-${elements.length}`} className={listClass}>
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineMarkdown(item, `li-${elements.length}-${idx}`)}
          </li>
        ))}
      </ListTag>
    );
    listItems = [];
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (trimmed.startsWith("### ")) {
      flushList();
      elements.push(
        <h3
          key={index}
          className="mt-3 mb-1 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
        >
          {renderInlineMarkdown(trimmed.slice(4), `h3-${index}`)}
        </h3>
      );
    } else if (trimmed.startsWith("#### ")) {
      flushList();
      elements.push(
        <h4
          key={index}
          className="mt-3 mb-1 text-sm font-semibold text-cyan-600 dark:text-cyan-400"
        >
          {renderInlineMarkdown(trimmed.slice(5), `h4-${index}`)}
        </h4>
      );
    } else if (trimmed.startsWith("> ")) {
      flushList();
      elements.push(
        <blockquote
          key={index}
          className="my-2.5 rounded-xl border-l-4 border-cyan-500 bg-cyan-500/10 p-3 text-xs text-slate-700 sm:text-sm dark:text-slate-300"
        >
          {renderInlineMarkdown(trimmed.slice(2), `bq-${index}`)}
        </blockquote>
      );
    } else if (/^\d+\.\s+/.test(trimmed)) {
      if (!isOrdered && listItems.length > 0) flushList();
      isOrdered = true;
      listItems.push(trimmed.replace(/^\d+\.\s+/, ""));
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (isOrdered && listItems.length > 0) flushList();
      isOrdered = false;
      listItems.push(trimmed.slice(2));
    } else if (trimmed === "---") {
      flushList();
      elements.push(
        <hr
          key={index}
          className="my-3 border-slate-200 dark:border-slate-800"
        />
      );
    } else if (trimmed.length > 0) {
      flushList();
      elements.push(
        <p
          key={index}
          className="my-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
        >
          {renderInlineMarkdown(trimmed, `p-${index}`)}
        </p>
      );
    }
  });

  flushList();
  return elements;
}
