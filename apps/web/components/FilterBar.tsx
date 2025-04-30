"use client";

import React from "react";
import { Search, Plus } from "lucide-react";

interface FilterBarProps {
  search: string;
  onSearch: (q: string) => void;
  onAdd: () => void;
}

export default function FilterBar({ search, onSearch, onAdd }: FilterBarProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row justify-between items-center gap-4">
      <div className="relative flex-grow">
        <Search
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          size={18}
        />
        <input
          type="text"
          placeholder="Search transactions..."
          className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 px-4 py-2 bg-[#14AE5C] text-white rounded-md hover:bg-[#34A853] transition-colors"
      >
        <Plus size={18} />
        Add Transaction
      </button>
    </div>
  );
}
