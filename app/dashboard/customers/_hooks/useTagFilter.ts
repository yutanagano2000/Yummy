"use client";

import { useState, useEffect, useCallback } from "react";
import { Tag } from "../_types";

export function useTagFilter() {
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTagFilter, setShowTagFilter] = useState(false);

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      const res = await fetch("/api/tags");
      if (res.ok) {
        const data = await res.json();
        setAllTags(data.tags);
      }
    } catch (error) {
      console.error("Failed to fetch tags:", error);
    }
  };

  const toggleTag = useCallback((tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  }, []);

  const clearTagFilter = useCallback(() => {
    setSelectedTags([]);
  }, []);

  const toggleShowFilter = useCallback(() => {
    setShowTagFilter((prev) => !prev);
  }, []);

  return {
    allTags,
    selectedTags,
    showTagFilter,
    toggleTag,
    clearTagFilter,
    toggleShowFilter,
  };
}
