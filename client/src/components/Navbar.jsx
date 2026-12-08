import React from "react";
import { Search, Bell, CircleUserRound } from "lucide-react";

function Navbar() {
  return (
    <header className="flex justify-between items-center">
      {/* Search */}
      <div className="flex items-center gap-3 px-5 py-3 rounded-full w-lg max-w-xl bg-slate-50">
        <Search size={20} className="text-slate-500" />
        <input
          type="text"
          placeholder="Search your files..."
          className="w-full text-sm text-slate-700 outline-none placeholder:text-slate-400"
        />
      </div>

      {/* bell icon */}
      <div className="flex gap-4">
        <div className="rounded-full bg-violet-50 p-3 hover:bg-violet-100">
          <Bell size={20} className="text-violet-700" />
        </div>
        <div className="rounded-full bg-violet-600 p-3 hover:bg-violet-700">
          <CircleUserRound size={20} className="text-white" />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
