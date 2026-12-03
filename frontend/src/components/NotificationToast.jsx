import React from 'react';

export default function NotificationToast({ toast }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[110] animate-scaleIn pointer-events-none">
      <div className="bg-slate-900/95 text-white px-4 py-3 rounded-xl shadow-2xl border border-indigo-500/30 flex items-center gap-3 text-xs backdrop-blur-md">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
        <span className="font-medium">{toast.message}</span>
      </div>
    </div>
  );
}
