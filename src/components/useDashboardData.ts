"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  type Stats,
  type AggregateRow as RecordRow,
  type LocationItem,
  fetchValidated,
  isStats,
  isRecords,
  isLocations,
} from "./publicContracts";
const RECORD_PAGE_SIZE = 50;
export function useDashboardData(initialStats: Stats | null) {
  const [stats, setStats] = useState<Stats | null>(initialStats);
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [recordPage, setRecordPage] = useState(1);
  const [pageJump, setPageJump] = useState("1");
  const [recordTotal, setRecordTotal] = useState(0);
  const [recordPageSize, setRecordPageSize] = useState(RECORD_PAGE_SIZE);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [activeTab, setActiveTab] = useState<"table" | "map">("table");
  const [filters, setFilters] = useState({
    violationCount: "",
    type: "",
    location: "",
    dateFrom: "",
    dateTo: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [requestError, setRequestError] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(recordPage));
    params.set("pageSize", String(RECORD_PAGE_SIZE));
    return params.toString();
  }, [filters, recordPage]);

  const totalRecordPages = Math.max(Math.ceil(recordTotal / recordPageSize), 1);
  const exportQuery = useMemo(() => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }
    return params.toString();
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchValidated("/api/stats", controller.signal, isStats)
      .then((nextStats) => {
        if (!controller.signal.aborted) setStats(nextStats);
      })
      .catch(() => {
        if (!controller.signal.aborted) setRequestError(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (activeTab !== "map") return;
    const controller = new AbortController();
    void fetchValidated("/api/locations", controller.signal, isLocations)
      .then((nextLocations) => {
        if (!controller.signal.aborted) setLocations(nextLocations);
      })
      .catch(() => {
        if (!controller.signal.aborted) setRequestError(true);
      });
    return () => controller.abort();
  }, [activeTab]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setIsLoading(true);
      try {
        const body = await fetchValidated(
          `/api/records?${query}`,
          controller.signal,
          isRecords,
        );
        if (controller.signal.aborted) return;
        setRecords(body.rows);
        setRecordTotal(body.total);
        setRecordPage(body.page);
        setPageJump(String(body.page));
        setRecordPageSize(body.pageSize);
      } catch {
        if (!controller.signal.aborted) {
          setRequestError(true);
          setRecords([]);
          setRecordTotal(0);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [query]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setFilters({
      violationCount: String(form.get("violationCount") ?? ""),
      type: String(form.get("type") ?? ""),
      location: String(form.get("location") ?? ""),
      dateFrom: String(form.get("dateFrom") ?? ""),
      dateTo: String(form.get("dateTo") ?? ""),
    });
    setRecordPage(1);
    setPageJump("1");
  }

  function goToRecordPage(nextPage: number) {
    const clampedPage = Math.min(
      Math.max(Math.trunc(nextPage), 1),
      totalRecordPages,
    );
    setRecordPage(clampedPage);
    setPageJump(String(clampedPage));
  }

  function submitPageJump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const requestedPage = Number(pageJump);
    if (!Number.isFinite(requestedPage)) {
      setPageJump(String(recordPage));
      return;
    }
    goToRecordPage(requestedPage);
  }

  return {
    stats,
    records,
    recordPage,
    pageJump,
    setPageJump,
    recordTotal,
    locations,
    activeTab,
    setActiveTab,
    isLoading,
    requestError,
    totalRecordPages,
    exportQuery,
    submit,
    goToRecordPage,
    submitPageJump,
  };
}
