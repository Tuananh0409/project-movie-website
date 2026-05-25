import React from "react";

interface AuthFeatureListProps {
  features: string[];
  className?: string;
}

export const AuthFeatureList: React.FC<AuthFeatureListProps> = ({
  features,
  className = "",
}) => (
  <ul className={`space-y-3 ${className}`}>
    {features.map((feature) => (
      <li key={feature} className="flex items-start gap-3">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-300">
          ✓
        </span>
        <p className="text-sm leading-relaxed text-slate-300">{feature}</p>
      </li>
    ))}
  </ul>
);

export default AuthFeatureList;
