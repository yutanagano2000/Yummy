"use client";

import { useState, useCallback } from "react";
import { Customer } from "../_types";

export function useCustomers(selectedTags: string[]) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = useCallback(async (searchQuery = "") => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("search", searchQuery);
      if (selectedTags.length > 0) params.set("tags", selectedTags.join(","));

      const res = await fetch(`/api/customers?${params}`);
      const data = await res.json();

      if (data.customers) {
        setCustomers(data.customers);
      }
    } catch (error) {
      console.error("Failed to fetch customers:", error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedTags]);

  return { customers, isLoading, fetchCustomers };
}
