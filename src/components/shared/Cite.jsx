/**
 * An inline citation.
 *
 * Renders the issuing authority as a link to it, so a claim can be checked at
 * source in one click. Deliberately quiet — a citation should be findable
 * without competing with the statement it supports.
 *
 * `title` carries the full description for hover and for screen readers, since
 * the visible label is an abbreviation like "CPCB" or "NGT".
 */
export default function Cite({ source, className = '' }) {
    if (!source) return null;
    return (
        <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            title={source.title}
            className={`whitespace-nowrap text-accent underline decoration-accent/35 underline-offset-2 transition-colors hover:text-accent-hover hover:decoration-accent-hover ${className}`}
        >
            {source.label}
        </a>
    );
}

/**
 * A list of citations after a statement, e.g. "CPCB · NGT".
 */
export function Cites({ sources = [], className = '' }) {
    const list = sources.filter(Boolean);
    if (!list.length) return null;
    return (
        <span className={`text-tick text-ink-faint ${className}`}>
            {list.map((source, i) => (
                <span key={source.id}>
                    {i > 0 && <span aria-hidden="true"> · </span>}
                    <Cite source={source} />
                </span>
            ))}
        </span>
    );
}
