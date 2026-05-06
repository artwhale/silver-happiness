"use client";

import { useState, useEffect } from "react";
import { EBEvent } from "@/lib/eventbrite";
import EventCard from "./EventCard";

type StatusFilter = "all" | "live" | "started" | "ended" | "completed";

export default function Dashboard() {
  const [events, setEvents] = useState<EBEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    fetch("/api/events")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setEvents(data.events ?? []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = events.filter((e) => {
    const matchSearch =
      !search ||
      e.name.text.toLowerCase().includes(search.toLowerCase()) ||
      e.venue?.address?.localized_address_display?.toLowerCase().includes(search.toLowerCase()) ||
      e.venue?.address?.city?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    all: events.length,
    live: events.filter((e) => e.status === "live").length,
    started: events.filter((e) => e.status === "started").length,
    ended: events.filter((e) => e.status === "ended").length,
    completed: events.filter((e) => e.status === "completed").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Event Attendee Dashboard</h1>
            <p className="text-xs text-gray-400 mt-0.5">In-person events only &middot; Powered by Eventbrite</p>
          </div>
          {!loading && !error && (
            <span className="text-sm text-gray-500">
              {events.length} event{events.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Filters */}
        {!loading && !error && events.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search by event name or venue…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
            />
            <div className="flex gap-1 bg-white rounded-lg border border-gray-200 p-1 flex-wrap">
              {(["all", "live", "started", "ended", "completed"] as StatusFilter[]).map((s) => (
                counts[s] > 0 || s === "all"
              ) && (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                    statusFilter === s
                      ? "bg-indigo-600 text-white"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {s} {s !== "all" && counts[s] > 0 && (
                    <span className="ml-1 opacity-70">{counts[s]}</span>
                  )}
                  {s === "all" && <span className="ml-1 opacity-70">{counts.all}</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* States */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <div className="text-center space-y-3">
              <svg className="h-8 w-8 animate-spin text-indigo-500 mx-auto" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <p className="text-sm text-gray-400">Loading events…</p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-5">
            <h2 className="font-semibold text-red-800 mb-1">Failed to load events</h2>
            <p className="text-sm text-red-600">{error}</p>
            <p className="text-xs text-red-400 mt-2">
              Make sure <code className="font-mono">EVENTBRITE_TOKEN</code> and{" "}
              <code className="font-mono">EVENTBRITE_ORG_ID</code> are set in your{" "}
              <code className="font-mono">.env.local</code> file.
            </p>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="text-center py-24 text-gray-400">
            <p className="text-lg font-medium">No in-person events found</p>
            <p className="text-sm mt-1">All events for this organization appear to be virtual, or none exist yet.</p>
          </div>
        )}

        {!loading && !error && events.length > 0 && filtered.length === 0 && (
          <p className="text-center text-gray-400 py-12 text-sm">
            No events match your search or filter.
          </p>
        )}

        {/* Event list */}
        <div className="space-y-3">
          {filtered.map((event, idx) => (
            <EventCard key={event.id} event={event} index={idx} />
          ))}
        </div>
      </main>
    </div>
  );
}
