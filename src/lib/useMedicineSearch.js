"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// Client-side cache so repeated keystrokes return instantly without any network call
const searchCache = new Map();

export function useMedicineSearch(initialQuery = "") {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState([]);
  const [topTags, setTopTags] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const abortControllerRef = useRef(null);

  const fetchSuggestions = useCallback(async (searchTerm) => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 1) {
      setSuggestions([]);
      setTopTags([]);
      setResults([]);
      setLoading(false);
      setHasSearched(false);
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    if (searchCache.has(cacheKey)) {
      const cached = searchCache.get(cacheKey);
      setSuggestions(cached.suggestions || []);
      setTopTags(cached.topTags || []);
      setResults(cached.results || []);
      setLoading(false);
      setHasSearched(true);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    // Do NOT show blocking loading UI - keep search responsive and smooth
    setLoading(false);
    setHasSearched(true);

    try {
      const res = await fetch(`/api/medicines/search?q=${encodeURIComponent(trimmed)}`, {
        signal: abortControllerRef.current.signal
      });

      if (!res.ok) throw new Error("Search request failed");
      const data = await res.json();
      
      const payload = {
        suggestions: data.suggestions || [],
        topTags: data.topTags || [],
        results: data.results || []
      };

      searchCache.set(cacheKey, payload);

      setSuggestions(payload.suggestions);
      setTopTags(payload.topTags);
      setResults(payload.results);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Search error:", err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Instant response on query change (no 200ms debounce wait)
  useEffect(() => {
    if (query.trim().length >= 1) {
      fetchSuggestions(query);
    } else {
      setSuggestions([]);
      setTopTags([]);
      setResults([]);
      setLoading(false);
      setHasSearched(false);
    }
  }, [query, fetchSuggestions]);

  const clear = useCallback(() => {
    setQuery("");
    setSuggestions([]);
    setTopTags([]);
    setResults([]);
    setIsOpen(false);
    setHasSearched(false);
    setLoading(false);
  }, []);

  return {
    query,
    setQuery,
    suggestions,
    topTags,
    results,
    loading,
    isOpen,
    setIsOpen,
    hasSearched,
    clear,
    fetchSuggestions
  };
}
