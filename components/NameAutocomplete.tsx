'use client';

import { useState, useEffect, useRef } from 'react';
import { useNameAutocomplete } from '@/lib/hooks/useNameAutocomplete';

interface NameAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}

export default function NameAutocomplete({ value, onChange, required = false }: NameAutocompleteProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { suggestions } = useNameAutocomplete(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load last used name from localStorage on mount
  useEffect(() => {
    if (!value) {
      const lastUsedName = localStorage.getItem('connerseur_last_name');
      if (lastUsedName) {
        onChange(lastUsedName);
      }
    }
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (name: string) => {
    onChange(name);
    setShowSuggestions(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor="guest-name" className="field-label">
        Your name
      </label>
      <input
        ref={inputRef}
        type="text"
        id="guest-name"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setShowSuggestions(true);
        }}
        onFocus={() => setShowSuggestions(true)}
        placeholder="First name is fine"
        autoComplete="given-name"
        required={required}
        className="field"
      />

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-paper-card border border-line-strong rounded-xl shadow-card max-h-48 overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelect(suggestion)}
              className="w-full text-left px-4 min-h-[44px] hover:bg-paper-deep transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
