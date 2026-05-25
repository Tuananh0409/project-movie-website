import React from "react";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";

export interface AuthInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  error?: string;
  success?: string;
  hint?: string;
}

export const AuthInput: React.FC<AuthInputProps> = ({
  label,
  icon: Icon,
  error,
  success,
  hint,
  className,
  id,
  ...props
}) => {
  const inputId = id ?? label.replace(/\s+/g, "-").toLowerCase();

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
      >
        {label}
      </label>
      <div
        className={clsx(
          "flex items-center gap-3 rounded-xl border bg-[#12122a] px-4 py-3 ring-0 transition",
          error && "border-red-500/50",
          !error && success && "border-emerald-500/40",
          !error &&
            !success &&
            "border-white/10 focus-within:border-violet-500/50 focus-within:ring-1 focus-within:ring-violet-500/30"
        )}
      >
        <Icon className="h-5 w-5 shrink-0 text-violet-400" aria-hidden />
        <input
          id={inputId}
          className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-red-400" role="alert">
          {error}
        </p>
      )}
      {!error && success && (
        <p className="mt-1.5 text-xs text-emerald-400">{success}</p>
      )}
      {!error && !success && hint && (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
};

export default AuthInput;
