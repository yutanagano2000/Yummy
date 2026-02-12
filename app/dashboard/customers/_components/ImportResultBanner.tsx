"use client";

import { IconX } from "@tabler/icons-react";
import { ImportResult } from "../_types";

interface Props {
  result: ImportResult;
  onClose: () => void;
}

export function ImportResultBanner({ result, onClose }: Props) {
  return (
    <div className="bg-white rounded-xl border-2 border-[#e8b4c8] p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold text-[#5c3d4e]">インポート結果</span>
        <button
          onClick={onClose}
          className="text-[#8b7082] hover:text-[#ff6b9d]"
        >
          <IconX className="w-4 h-4" />
        </button>
      </div>
      <div className="flex gap-4 text-sm">
        <span className="text-green-600">成功: {result.imported}件</span>
        <span className="text-yellow-600">スキップ: {result.skipped}件</span>
        {result.errors.length > 0 && (
          <span className="text-red-500">エラー: {result.errors.length}件</span>
        )}
      </div>
      {result.errors.length > 0 && (
        <div className="mt-2 text-xs text-red-500">
          {result.errors.slice(0, 3).map((err, i) => (
            <p key={i}>{err}</p>
          ))}
          {result.errors.length > 3 && (
            <p>...他{result.errors.length - 3}件のエラー</p>
          )}
        </div>
      )}
    </div>
  );
}
