import type { ReactNode } from "react";

export default function Card({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-3xl p-6 shadow-sm ${className}`}>
      {title && <h2 className="text-xl font-bold mb-4">{title}</h2>}
      {children}
    </div>
  );
}

export const btn =
  "bg-[#5A5595] text-white px-8 py-3 rounded-2xl font-semibold hover:opacity-90 disabled:opacity-50";

export function ErrorBox({ message }: { message: string }) {
  return (
    <p className="bg-red-100 text-red-700 rounded-2xl px-4 py-3 mb-4">{message}</p>
  );
}
