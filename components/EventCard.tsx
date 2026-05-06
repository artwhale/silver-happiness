"use client";

import { useState, useCallback } from "react";
import { EBEvent, EBAttendee } from "@/lib/eventbrite";
import AttendeeTable from "./AttendeeTable";

interface Props {
  event: EBEvent;
  index: number;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

type LoadState = "idle" | "loading" | "loaded" | "error";

export default function EventCard({ event, index }: Props) {
  const [open, setOpen] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [attendees, setAttendees] = useState<EBAttendee[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const loadAttendees = useCallback(async () => {
    if (loadState !== "idle") return;
    setLoadState("loading");
    try {
      const res = await fetch(`/api/events/${event.id}/attendees`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load attendees");
      setAttendees(data.attendees ?? []);
      setLoadState("loaded");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setLoadState("error");
    }
  }, [event.id, loadState]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && loadState === "idle") loadAttendees();
  };

  const activeCount = attendees.filter((a) => !a.cancelled && !a.refunded).length;
  const checkedIn = attendees.filter((a) => a.checked_in && !a.cancelled && !a.refunded).length;

  const statusColors: Record<string, string> = {
    live: "bg-green-100 text-green-800",
    started: "bg-blue-100 text-blue-800",
    ended: "bg-gray-100 text-gray-600",
    completed: "bg-gray-100 text-gray-600",
    canceled: "bg-red-100 text-red-700",
    draft: "bg-yellow-100 text-yellow-800",
  };
  const statusStyle = statusColors[event.status] ?? "bg-gray-100 text-gray-600";

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <button
        onClick={handleToggle}
        className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 hover:bg-gray-50 transition-colors"
        aria-expanded={open}
      >
        <div className="flex items-start gap-4 min-w-0">
          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
            {index + 1}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-semibold text-gray-900 truncate">
                {event.name.text}
              </h2>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${statusStyle}`}>
                {event.status}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {formatDate(event.start.local)}
              {event.venue?.address?.localized_address_display && (
                <> &mdash; {event.venue.address.localized_address_display}</>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 flex-shrink-0 text-sm text-right">
          {loadState === "loaded" && (
            <div className="hidden sm:flex gap-4">
              <div className="text-center">
                <div className="font-semibold text-gray-900">{activeCount}</div>
                <div className="text-xs text-gray-400">Attendees</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-green-700">{checkedIn}</div>
                <div className="text-xs text-gray-400">Checked In</div>
              </div>
            </div>
          )}
          {loadState === "loading" && (
            <svg className="h-4 w-4 animate-spin text-indigo-500" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          )}
          <svg
            className={`h-5 w-5 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="px-6 pb-6 border-t border-gray-100">
          <div className="pt-4">
            {loadState === "loading" && (
              <p className="text-sm text-gray-400 text-center py-8">Loading attendees…</p>
            )}
            {loadState === "error" && (
              <div className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3">
                Error: {errorMsg}
              </div>
            )}
            {loadState === "loaded" && (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-700">
                    Attendees
                    <span className="ml-2 text-gray-400 font-normal">({activeCount} active)</span>
                  </h3>
                  {checkedIn > 0 && (
                    <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">
                      {checkedIn} of {activeCount} checked in
                    </span>
                  )}
                </div>
                <AttendeeTable attendees={attendees} />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
