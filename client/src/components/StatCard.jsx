import React from "react";

function StatCard({ title, value, icon: Icon, color, iconColor }) {
  return (
    <div
      className={`flex items-center gap-5 sm:gap-1 rounded-2xl p-6 sm:p-8 ${color}`}
    >
      <div className="rounded-2xl bg-white/50 p-4">
        <Icon size={20} className={`${iconColor} `} />
      </div>

      <div>
        <h2 className="text-3xl font-bold text-slate-900">{value}</h2>

        <p className="mt-1 text-sm font-medium text-slate-600">{title}</p>
      </div>
    </div>
  );
}

export default StatCard;
