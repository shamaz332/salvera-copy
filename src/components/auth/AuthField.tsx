import type { InputHTMLAttributes, ReactNode } from "react";

type AuthFieldProps = {
  id: string;
  label: string;
  icon?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>;

export function AuthField({ id, label, icon, className, ...props }: AuthFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="text-xs tracking-wide-xl uppercase text-foreground/80">
        {label}
      </label>
      <div className="relative mt-2">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={`w-full border border-hairline bg-transparent py-2.5 text-sm text-foreground transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold/40 ${
            icon ? "pl-10 pr-4" : "px-4"
          } ${className ?? ""}`}
          {...props}
        />
      </div>
    </div>
  );
}
