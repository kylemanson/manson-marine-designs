import { Fragment, type ReactNode } from "react";

export interface InlineFigure {
  src: string;
  alt: string;
  caption?: string;
}

interface ArticleContentProps {
  content: string;
  /**
   * Photos placed in the text with a "{{figure:key}}" block. A block that
   * names several keys, "{{figure:a|b}}", shows them side by side.
   */
  figures?: Record<string, InlineFigure>;
}

const FIGURE_BLOCK = /^\{\{figure:([\w|-]+)\}\}$/;
const REFERENCE_HEADING = /^(works? cited|references|bibliography)$/i;

/** Turns *text* into italics; everything else stays plain text. */
const renderInline = (text: string): ReactNode =>
  text.split(/(\*[^*\n]+\*)/).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
      <em key={i}>{part.slice(1, -1)}</em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );

const Figure = ({ fig }: { fig: InlineFigure }) => (
  <figure>
    <a href={fig.src} target="_blank" rel="noopener noreferrer">
      <img
        src={fig.src}
        alt={fig.alt}
        loading="lazy"
        className="w-full h-auto rounded-xl border border-border"
      />
    </a>
    {fig.caption && (
      <figcaption className="text-sm text-muted-foreground mt-2 text-center">
        {fig.caption}
      </figcaption>
    )}
  </figure>
);

const ArticleContent = ({ content, figures }: ArticleContentProps) => {
  const blocks = content.trim().split(/\n\s*\n/);
  let inReferences = false;

  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        const figureMatch = block.trim().match(FIGURE_BLOCK);
        if (figureMatch) {
          const figs = figureMatch[1]
            .split("|")
            .map((key) => figures?.[key])
            .filter((fig): fig is InlineFigure => Boolean(fig));
          if (figs.length === 0) return null;
          return (
            <div
              key={i}
              className={
                figs.length === 1
                  ? "lg:-mx-24"
                  : "grid grid-cols-1 sm:grid-cols-2 gap-4 lg:-mx-12"
              }
            >
              {figs.map((fig) => (
                <Figure key={fig.src} fig={fig} />
              ))}
            </div>
          );
        }

        if (block.startsWith("## ")) {
          const heading = block.replace(/^##\s+/, "");
          inReferences = REFERENCE_HEADING.test(heading.trim());
          return (
            <h2
              key={i}
              className="text-2xl font-semibold text-foreground pt-4"
            >
              {heading}
            </h2>
          );
        }

        if (block.startsWith("- ")) {
          const items = block.split("\n").map((l) => l.replace(/^-\s+/, ""));
          return (
            <ul key={i} className="list-disc pl-6 space-y-3 text-muted-foreground leading-relaxed">
              {items.map((item, j) => (
                <li key={j}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={i}
            className={
              inReferences
                ? "text-muted-foreground leading-relaxed pl-8 -indent-8 break-words"
                : "text-muted-foreground leading-relaxed"
            }
          >
            {renderInline(block)}
          </p>
        );
      })}
    </div>
  );
};

export default ArticleContent;
