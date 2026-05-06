const BASE_URL = "https://www.eventbriteapi.com/v3";

function getToken(): string {
  const token = process.env.EVENTBRITE_TOKEN;
  if (!token) throw new Error("EVENTBRITE_TOKEN environment variable is not set");
  return token;
}

function getOrgId(): string {
  const orgId = process.env.EVENTBRITE_ORG_ID;
  if (!orgId) throw new Error("EVENTBRITE_ORG_ID environment variable is not set");
  return orgId;
}

async function ebFetch(path: string) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Eventbrite API error ${res.status}: ${text}`);
  }
  return res.json();
}

export interface EBEvent {
  id: string;
  name: { text: string };
  description: { text: string | null };
  start: { local: string; utc: string };
  end: { local: string; utc: string };
  online_event: boolean;
  status: string;
  url: string;
  venue?: {
    id: string;
    name: string;
    address: {
      localized_address_display: string;
      city: string;
      region: string;
    };
  };
  logo?: { url: string } | null;
  capacity: number | null;
  capacity_is_custom: boolean;
}

export interface EBAttendee {
  id: string;
  created: string;
  changed: string;
  ticket_class_name: string;
  status: string;
  checked_in: boolean;
  cancelled: boolean;
  refunded: boolean;
  profile: {
    name: string;
    email: string;
    first_name: string;
    last_name: string;
    cell_phone?: string;
  };
  order_id: string;
  barcodes: Array<{ barcode: string; status: string }>;
}

export async function fetchInPersonEvents(): Promise<EBEvent[]> {
  const orgId = getOrgId();
  const allEvents: EBEvent[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const data = await ebFetch(
      `/organizations/${orgId}/events/?expand=venue&order_by=start_asc&page=${page}&page_size=50`
    );
    const events: EBEvent[] = data.events ?? [];
    allEvents.push(...events.filter((e) => !e.online_event));
    hasMore = data.pagination?.has_more_items ?? false;
    page++;
  }

  return allEvents;
}

export async function fetchAttendees(eventId: string): Promise<EBAttendee[]> {
  const allAttendees: EBAttendee[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const data = await ebFetch(
      `/events/${eventId}/attendees/?page=${page}&page_size=50`
    );
    const attendees: EBAttendee[] = data.attendees ?? [];
    allAttendees.push(...attendees);
    hasMore = data.pagination?.has_more_items ?? false;
    page++;
  }

  return allAttendees;
}
