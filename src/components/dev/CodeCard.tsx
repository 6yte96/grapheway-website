import { DevCopy } from "./DevCopy";

export function CodeCard({
  filename,
  code,
  badge,
  className = "",
  copyLabel = "Copy",
}: {
  filename: string;
  code: string;
  badge?: string;
  className?: string;
  copyLabel?: string;
}) {
  return (
    <div className={`dev-code ${className}`.trim()}>
      <div className="dev-code__bar">
        <span className="dev-window__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="dev-code__file">{filename}</span>
        {badge && <span className="dev-code__badge">{badge}</span>}
        <DevCopy
          value={code}
          label={copyLabel}
          iconOnly
          ariaLabel={`Copy ${filename}`}
          className="dev-copy--quiet dev-code__copy"
        />
      </div>
      <pre tabIndex={0} className="dev-code__pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
