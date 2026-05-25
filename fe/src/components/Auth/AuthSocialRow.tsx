import React from "react";

/** Hàng nút mạng xã hội (UI — tích hợp OAuth sau) */
export const AuthSocialRow: React.FC = () => (
  <div className="mt-8 border-t border-white/10 pt-6">
    <p className="mb-4 text-center text-xs text-slate-500">
      Hoặc tiếp tục với
    </p>
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: "Facebook", short: "FB", color: "hover:border-blue-500/40 hover:bg-blue-500/10" },
        { label: "Google", short: "GG", color: "hover:border-red-500/40 hover:bg-red-500/10" },
        { label: "Twitter", short: "X", color: "hover:border-sky-500/40 hover:bg-sky-500/10" },
      ].map((item) => (
        <button
          key={item.label}
          type="button"
          title={item.label}
          className={`rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-slate-300 transition ${item.color}`}
          onClick={() => {
            /* OAuth — chưa tích hợp */
          }}
        >
          {item.short}
        </button>
      ))}
    </div>
  </div>
);

export default AuthSocialRow;
