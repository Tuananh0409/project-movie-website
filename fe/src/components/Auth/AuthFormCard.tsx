import React from "react";

interface AuthFormCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AuthFormCard: React.FC<AuthFormCardProps> = ({
  title,
  subtitle,
  children,
  footer,
}) => (
  <div className="rounded-2xl border border-white/10 bg-[#12122a]/90 p-6 shadow-xl shadow-black/20 backdrop-blur-sm sm:p-8 lg:min-h-[520px] lg:p-10">
    <div className="mb-8">
      <h1 className="font-oswald text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
    </div>
    {children}
    {footer}
  </div>
);

export default AuthFormCard;
