"use client";

import { IconX } from "@tabler/icons-react";
import { Tag } from "../_types";

interface Props {
  allTags: Tag[];
  selectedTags: string[];
  showTagFilter: boolean;
  onToggleTag: (tagId: string) => void;
  onClearFilter: () => void;
}

export function TagFilter({ allTags, selectedTags, showTagFilter, onToggleTag, onClearFilter }: Props) {
  if (!showTagFilter) return null;

  return (
    <div className="bg-white rounded-xl border-2 border-[#e8b4c8] p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold text-[#5c3d4e]">タグで絞り込み</span>
        {selectedTags.length > 0 && (
          <button
            onClick={onClearFilter}
            className="text-xs text-[#8b7082] hover:text-[#ff6b9d] flex items-center gap-1"
          >
            <IconX className="w-3 h-3" />
            クリア
          </button>
        )}
      </div>
      {allTags.length === 0 ? (
        <p className="text-sm text-[#8b7082]">タグがありません</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {allTags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => onToggleTag(tag.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                selectedTags.includes(tag.id)
                  ? "ring-2 ring-offset-1 ring-[#ff8fab] scale-105"
                  : "hover:scale-105"
              }`}
              style={{
                backgroundColor: tag.color + "30",
                color: "#5c3d4e",
              }}
            >
              {tag.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface SelectedTagsProps {
  allTags: Tag[];
  selectedTags: string[];
  showTagFilter: boolean;
  onToggleTag: (tagId: string) => void;
}

export function SelectedTagsDisplay({ allTags, selectedTags, showTagFilter, onToggleTag }: SelectedTagsProps) {
  if (selectedTags.length === 0 || showTagFilter) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-[#8b7082]">絞り込み:</span>
      {selectedTags.map((tagId) => {
        const tag = allTags.find((t) => t.id === tagId);
        if (!tag) return null;
        return (
          <span
            key={tag.id}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: tag.color + "30", color: "#5c3d4e" }}
          >
            {tag.name}
            <button onClick={() => onToggleTag(tag.id)} className="hover:text-red-500">
              <IconX className="w-3 h-3" />
            </button>
          </span>
        );
      })}
    </div>
  );
}
