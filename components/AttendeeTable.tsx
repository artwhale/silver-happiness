"use client";

import { EBAttendee } from "@/lib/eventbrite";

interface Props {
  attendees: EBAttendee[];
}

export default function AttendeeTable({ attendees }: Props) {
  if (attendees.length === 0) {
    return (
      <p className="text-sm text-gray-400 italic py-4 text-center">
        No attendees found for this event.
      </p>
    );
  }

  const active = attendees.filter((a) => !a.cancelled && !a.refunded);
  const cancelled = attendees.filter((a) => a.cancelled || a.refunded);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">#</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Name</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Email</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Ticket Type</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Checked In</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">Order ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {active.map((attendee, idx) => (
              <tr key={attendee.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-400">{idx + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {attendee.profile.name || `${attendee.profile.first_name} ${attendee.profile.last_name}`.trim() || "—"}
                </td>
                <td className="px-4 py-3 text-gray-600">{attendee.profile.email || "—"}</td>
                <td className="px-4 py-3 text-gray-600">{attendee.ticket_class_name || "—"}</td>
                <td className="px-4 py-3">
                  {attendee.checked_in ? (
                    <span className="inline-flex items-center gap-1 text-green-700 font-medium">
                      <span className="h-2 w-2 rounded-full bg-green-500 inline-block" />
                      Yes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-gray-400">
                      <span className="h-2 w-2 rounded-full bg-gray-300 inline-block" />
                      No
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-400 font-mono text-xs">{attendee.order_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {cancelled.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-gray-400 hover:text-gray-600 select-none">
            {cancelled.length} cancelled / refunded ticket{cancelled.length !== 1 ? "s" : ""}
          </summary>
          <div className="mt-2 overflow-x-auto rounded-lg border border-gray-200 opacity-60">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-500">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-500">Email</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {cancelled.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 text-gray-500 line-through">{a.profile.name || "—"}</td>
                    <td className="px-4 py-3 text-gray-400 line-through">{a.profile.email || "—"}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-red-400 font-medium uppercase">
                        {a.refunded ? "Refunded" : "Cancelled"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}
