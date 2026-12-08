import React from "react";

function Loader() {
  return (
    <div className="inline-flex flex-col items-center justify-center p-6 bg-white border border-violet-100/80 rounded-2xl shadow-xl shadow-violet-500/5 backdrop-blur-sm min-w-[140px] transition-all">
      {/* 1. Dynamic Premium Spinning Ring */}
      <div className="relative flex items-center justify-center mb-3">
        {/* Outer glowing pulsing aura */}
        <div className="absolute w-10 h-10 bg-violet-400/20 rounded-full blur-md animate-pulse" />

        {/* Smooth continuous spinning circle gradient tracking lines */}
        <div className="w-9 h-9 border-4 border-violet-100 border-t-violet-600 rounded-full animate-spin" />

        {/* Inner reverse micro dot ring */}
        <div className="absolute w-4 h-4 border border-dashed border-indigo-400 rounded-full animate-reverse-spin opacity-60" />
      </div>

      {/* 2. Sleek Context Loading Label Text */}
      <span className="text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent tracking-widest uppercase animate-pulse">
        Loading...
      </span>
    </div>
  );
}

export default Loader;
