# GoToken

**Skip the waiting. Know your turn.**

GoToken is a modern digital queue and token management system built for college offices, help desks, clinics, labs, and service counters. Visitors take a digital token and track their live position, operators manage queues from a dedicated console, and a high-contrast TV Queue Board displays active calls across the room.

---

## Features

- **Landing Screen & Live Preview**: Interactive queue preview showing currently serving tokens, next token numbers, and estimated wait times across counters.
- **3-Step Visitor Token Flow**: Select a service card, confirm live queue wait details, and receive an instant digital token with duplicate-token protection.
- **Live Queue Tracker**: Shows `NOW SERVING`, `YOUR TOKEN`, people ahead, deterministic estimated wait time, transit-style progress indicator, turn-arrival alert, and token cancellation with confirmation.
- **Operator Dashboard**: Switch between service counters, open new queues/counters, view real-time metrics (`Currently Serving`, `Waiting`, `Served Today`, `Average Wait`), `CALL NEXT`, `Complete`, `Recall`, `Skip`, `Pause/Resume Queue`, and `Reset Queue`.
- **TV Queue Board (`/board`)**: High-contrast, large-screen display with single-counter focus and all-counters overview, fullscreen toggle, and token-change animations.
- **Offline & Cross-Tab Sync**: Works completely offline using `localStorage` with automatic cross-tab updates so Operator, Visitor, and TV Board tabs stay synchronized in real time.

---

## Tech Stack

- **Frontend**: React 18 + Vite 5
- **Styling**: Tailwind CSS 3
- **Icons**: Lucide React
- **Routing**: React Router v6
- **State & Persistence**: React Context + `localStorage` (no backend, database, or API keys required)

---

## Folder Structure

```text
gotoken/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── BrandLogo.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── EmptyState.jsx
│   │   ├── LiveQueueIndicator.jsx
│   │   ├── Navbar.jsx
│   │   ├── OperatorControls.jsx
│   │   ├── QueueDisplay.jsx
│   │   ├── QueueProgress.jsx
│   │   ├── QueueStats.jsx
│   │   ├── ServiceCard.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── Toast.jsx
│   │   ├── TokenCard.jsx
│   │   └── TokenTimeline.jsx
│   ├── context/
│   │   └── QueueContext.jsx
│   ├── data/
│   │   └── demoData.js
│   ├── hooks/
│   │   └── useQueue.js
│   ├── pages/
│   │   ├── BoardPage.jsx
│   │   ├── GetTokenPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── LiveQueuePage.jsx
│   │   └── OperatorPage.jsx
│   ├── services/
│   │   └── queueEngine.js
│   ├── storage/
│   │   └── queueStorage.js
│   ├── utils/
│   │   └── formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## Installation

Prerequisites: **Node.js 18+** and **npm**.

```bash
git clone https://github.com/realharshsharma24/GO-TOKEN.git
cd GO-TOKEN
npm install
```

> **Windows PowerShell note:** If script execution policy blocks `npm`, use `npm.cmd install` and `npm.cmd run dev` (or run from Command Prompt).

---

## Running Locally

Start the local Vite development server:

```bash
npm run dev
```

Then open the URL printed in your terminal (typically `http://localhost:5173`).

To create a production build and preview it locally:

```bash
npm run build
npm run preview
```

---

## How to Use Visitor Mode

1. Click **Get a Token** on the home screen (or navigate to `/token`).
2. Choose a service counter (e.g., *Student Help Desk*, *Accounts*, *Examination Cell*, *Library*, *Lab Support*).
3. Review the current people waiting and estimated wait time, then click **Take Token**.
4. Track your live position on **Live Queue** (`/queue`), where you can see the currently serving token, people ahead, transit progress, and cancel your token if needed.

---

## How to Use Operator Mode

1. Click **Operator Dashboard** (or navigate to `/operator`).
2. Select a counter from the top service strip, or click **Open Queue** to create a new service counter.
3. Click **CALL NEXT** to complete the current visitor (if any) and call the next waiting token.
4. Use **Complete**, **Recall**, **Skip**, **Pause Queue / Resume Queue**, or **Reset Queue** as needed.
5. Open **TV Display** (`/board`) in another browser window or tab to watch changes update live on the public display board.

---

## How Local Storage Works

All state (`services`, `queues`, `tokens`, `currentTokenId`, `visitorTokenId`, timestamps, and queue status) is stored under the key `gotoken_app_state_v1` via [src/storage/queueStorage.js](src/storage/queueStorage.js).

- Refreshing the browser preserves the exact queue state and active visitor token.
- If `localStorage` is unavailable or contains corrupted JSON, GoToken automatically recovers cleanly with safe fallback state and shows a non-blocking notice.
- Opening `/operator`, `/queue`, and `/board` in separate tabs of the same browser syncs changes automatically via the browser `storage` event.

---

## Resetting Demo Data

GoToken initializes with realistic sample services and tokens defined in [src/data/demoData.js](src/data/demoData.js).

To restore the initial sample data at any time:
- Open the **Operator Dashboard** (`/operator`) and click **Reset Demo**, then confirm.

---

## Future Improvements

- Optional lightweight WebSocket / SSE backend for multi-device sync across phones and lobby TVs.
- Browser Web Audio chime or push notifications when a visitor's token is called.
- Printable QR code generator per service desk so visitors can scan directly into `/token?service=<id>`.
- Daily CSV export of served timestamps and counter throughput metrics.

---

## License

This project is licensed under the [MIT License](LICENSE).
