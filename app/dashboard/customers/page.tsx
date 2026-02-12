"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  IconPlus, IconSearch, IconHeart, IconUser, IconTag, IconLoader2, IconDownload, IconUpload
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomers, useTagFilter, useCustomerIO } from "./_hooks";
import { CustomerCard, TagFilter, SelectedTagsDisplay, ImportResultBanner } from "./_components";

export default function CustomersPage() {
  const [search, setSearch] = useState("");

  const {
    allTags,
    selectedTags,
    showTagFilter,
    toggleTag,
    clearTagFilter,
    toggleShowFilter,
  } = useTagFilter();

  const { customers, isLoading, fetchCustomers } = useCustomers(selectedTags);

  const {
    isExporting,
    isImporting,
    importResult,
    handleExport,
    handleImport,
    clearImportResult,
  } = useCustomerIO(() => fetchCustomers());

  useEffect(() => {
    fetchCustomers();
  }, [selectedTags, fetchCustomers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers(search);
  };

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-black text-[#5c3d4e] flex items-center gap-2">
          <IconHeart className="w-6 h-6 text-[#ff6b9d]" />
          顧客一覧
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="border-[#e8b4c8]"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? (
              <IconLoader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <IconDownload className="w-4 h-4 mr-1" />
            )}
            エクスポート
          </Button>
          <label className="cursor-pointer">
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleImport}
              disabled={isImporting}
            />
            <Button
              variant="outline"
              className="border-[#e8b4c8] pointer-events-none"
              disabled={isImporting}
              asChild
            >
              <span>
                {isImporting ? (
                  <IconLoader2 className="w-4 h-4 mr-1 animate-spin" />
                ) : (
                  <IconUpload className="w-4 h-4 mr-1" />
                )}
                インポート
              </span>
            </Button>
          </label>
          <Link href="/dashboard/customers/new">
            <Button className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] hover:from-[#ff7a9e] hover:to-[#f596b5] text-white font-bold">
              <IconPlus className="w-4 h-4 mr-1" />
              新規登録
            </Button>
          </Link>
        </div>
      </div>

      {/* インポート結果 */}
      {importResult && (
        <ImportResultBanner result={importResult} onClose={clearImportResult} />
      )}

      {/* 検索とフィルター */}
      <div className="space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b7082]" />
            <Input
              placeholder="名前・電話番号で検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 border-[#e8b4c8]"
            />
          </div>
          <Button type="submit" variant="outline" className="border-[#e8b4c8]">
            検索
          </Button>
          <Button
            type="button"
            variant="outline"
            className={`border-[#e8b4c8] ${selectedTags.length > 0 ? "bg-[#fff0f5]" : ""}`}
            onClick={toggleShowFilter}
          >
            <IconTag className="w-4 h-4 mr-1" />
            タグ
            {selectedTags.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs bg-[#ff8fab] text-white rounded-full">
                {selectedTags.length}
              </span>
            )}
          </Button>
        </form>

        <TagFilter
          allTags={allTags}
          selectedTags={selectedTags}
          showTagFilter={showTagFilter}
          onToggleTag={toggleTag}
          onClearFilter={clearTagFilter}
        />

        <SelectedTagsDisplay
          allTags={allTags}
          selectedTags={selectedTags}
          showTagFilter={showTagFilter}
          onToggleTag={toggleTag}
        />
      </div>

      {/* 顧客リスト */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-[#f8a5c2] animate-spin" />
        </div>
      ) : customers.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#fce4ec] mb-4">
            <IconUser className="w-8 h-8 text-[#ff6b9d]" />
          </div>
          <p className="text-[#8b7082] mb-4">
            {selectedTags.length > 0 || search
              ? "条件に一致する顧客が見つかりません"
              : "顧客がまだ登録されていません"}
          </p>
          {!selectedTags.length && !search && (
            <Link href="/dashboard/customers/new">
              <Button className="bg-gradient-to-r from-[#ff8fab] to-[#f8a5c2] text-white font-bold">
                <IconPlus className="w-4 h-4 mr-1" />
                最初の顧客を登録
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {customers.map((customer) => (
            <CustomerCard key={customer.id} customer={customer} />
          ))}
        </div>
      )}
    </div>
  );
}
