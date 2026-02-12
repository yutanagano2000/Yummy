"use client";

import { useState, useCallback } from "react";
import { ImportResult } from "../_types";

export function useCustomerIO(onImportComplete: () => void) {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const res = await fetch("/api/customers/export");
      if (!res.ok) throw new Error("エクスポートに失敗しました");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `customers_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error("Export failed:", error);
      alert("エクスポートに失敗しました");
    } finally {
      setIsExporting(false);
    }
  }, []);

  const handleImport = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/customers/import", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setImportResult({
          imported: data.imported,
          skipped: data.skipped,
          errors: data.errors || [],
        });
        onImportComplete();
      } else {
        alert(data.error || "インポートに失敗しました");
      }
    } catch (error) {
      console.error("Import failed:", error);
      alert("インポートに失敗しました");
    } finally {
      setIsImporting(false);
      e.target.value = "";
    }
  }, [onImportComplete]);

  const clearImportResult = useCallback(() => {
    setImportResult(null);
  }, []);

  return {
    isExporting,
    isImporting,
    importResult,
    handleExport,
    handleImport,
    clearImportResult,
  };
}
