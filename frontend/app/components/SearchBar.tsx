'use client';

import React, { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search notes...',
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);

  const clearSearch = () => {
    onChange('');
  };

  return (
    <div className="relative group">
      <div className={`relative transition-all duration-300 ${isFocused ? 'scale-105' : ''}`}>
        <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-200 ${
          isFocused ? 'text-blue-500' : 'text-gray-400'
        } w-4 h-4`} />
        
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
        />
        
        {value && (
          <button
            onClick={clearSearch}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        )}
        
        {/* Animated border */}
        <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 opacity-0 group-hover:opacity-20 transition-opacity duration-300 -z-10`} />
      </div>
      
      {/* Search stats */}
      {value && (
        <div className="absolute -bottom-8 left-0 text-xs text-gray-500 dark:text-gray-400 animate-fadeIn">
          Searching in titles and content...
        </div>
      )}
    </div>
  );
}