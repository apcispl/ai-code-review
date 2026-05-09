import { type ReactNode } from "react";

type CardProps = {
  title?: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
};

export function Card({ title, description, footer, children }: CardProps) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 shadow-sm backdrop-blur">
      {(title || description) && (
        <header className="px-6 pt-6">
          {title && (
            <h2 className="text-base font-semibold tracking-tight text-white">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1 text-sm leading-6 text-zinc-300">
              {description}
            </p>
          )}
        </header>
      )}

      <div className="px-6 pb-6 pt-5">{children}</div>

      {footer && (
        <footer className="border-t border-white/10 px-6 py-4">{footer}</footer>
      )}
    </section>
  );
}
