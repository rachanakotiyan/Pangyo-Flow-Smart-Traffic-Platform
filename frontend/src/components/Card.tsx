import type { ReactNode } from "react";

export default function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {(title || subtitle || action) && (
        <div className="panel-body panel-header">
          <div>
            {title && <h2 className="panel-title">{title}</h2>}
            {subtitle && <p className="panel-subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={`panel-body${title || subtitle || action ? "" : " panel-body-only"}`}>
        {children}
      </div>
    </section>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return <p className="error-box" role="alert">{message}</p>;
}

export function LoadingState({ label = "Loading historical data…" }: { label?: string }) {
  return (
    <div className="empty-state" role="status">
      {label}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="empty-state">{children}</div>;
}

export function StatusBadge({ level }: { level: string }) {
  const tone = level === "LOW" ? "risk-low" : level === "MEDIUM" ? "risk-medium" : "risk-high";
  return <span className={`status-badge ${tone}`}>{level}</span>;
}
