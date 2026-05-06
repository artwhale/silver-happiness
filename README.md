# Event Attendee Dashboard

A dashboard for viewing ticket purchasers for your in-person Eventbrite events, organized by event.

## Features

- Lists all **in-person** events for your Eventbrite organization (virtual events are excluded automatically)
- Click any event to expand and load its attendee list on demand
- Search events by name or venue
- Filter events by status (live, started, ended, completed)
- Attendee table shows: name, email, ticket type, check-in status, and order ID
- Cancelled/refunded tickets shown separately in a collapsible section
- Your Eventbrite API token stays server-side and is never exposed to the browser

## Setup

### 1. Get your Eventbrite credentials

**API Token**
1. Go to [Eventbrite Account Settings → Apps](https://www.eventbrite.com/account-settings/apps)
2. Create a new app or use an existing one
3. Copy the **Private token**

**Organization ID**
1. Log in to Eventbrite and navigate to your organization
2. The ID is in the URL: `https://www.eventbrite.com/organizations/YOUR_ORG_ID/overview/`

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in your values:

```
EVENTBRITE_TOKEN=your_private_token_here
EVENTBRITE_ORG_ID=your_organization_id_here
```

### 3. Install dependencies and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

Deploy to [Vercel](https://vercel.com) or any platform that supports Next.js. Add `EVENTBRITE_TOKEN` and `EVENTBRITE_ORG_ID` as environment variables in your deployment settings — do **not** commit `.env.local` to version control.

## API Routes

| Route | Description |
|---|---|
| `GET /api/events` | Returns all in-person events for the configured organization |
| `GET /api/events/[id]/attendees` | Returns all attendees for a specific event |

Data is cached for 60 seconds per request to avoid hitting Eventbrite rate limits.
