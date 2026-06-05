# 🌍 Public Holidays Explorer

> A full-stack analytics app powered by **Microsoft Fabric** — from raw data in a Lakehouse to an interactive web experience with charts, filters, and export.

[![Built with Rayfin](https://img.shields.io/badge/Built%20with-Rayfin-6366f1?style=flat-square)](https://aka.ms/rayfin)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite)](https://vitejs.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

---

## What is this?

**Public Holidays Explorer** is a Fabric App that lets you explore, filter, chart, compare, and export public holiday data from around the world — all backed by a Power BI semantic model and deployed to Fabric with Rayfin.

### ✨ Features

| Feature | Description |
|---------|-------------|
| 📊 **Data Table** | Browse 5,000+ holiday records with multi-filter (country, year, holiday name) and full-text search |
| 📈 **Charts** | Bar charts showing holidays by country (Top 20) or by month — powered by Recharts |
| 📅 **Calendar View** | Interactive month/year calendar with holiday indicators and tooltips |
| 🔀 **Country Comparator** | Compare 2–3 countries side-by-side to find shared vs. unique holidays |
| 📤 **Export** | One-click CSV/TSV export (clipboard-safe for sandboxed Fabric environments) |
| 🎨 **Theming** | Automatic dark/light mode synced with Fabric portal |

---

## Architecture

![Architecture](media/architecture.png)

---

## Prerequisites

| Requirement | Details |
|-------------|---------|
| Microsoft Fabric | Workspace with capacity (trial or paid) |
| Node.js | v18 or higher |
| npm | v9 or higher |
| Rayfin CLI | Installed automatically via `npx` |

---

## 🚀 Full Setup Guide

This guide walks you through the entire data-to-app pipeline — from creating the data layer in Fabric to deploying the live application.

---

### Step 1 — Create a Lakehouse

1. Open your Fabric workspace in the [Fabric Portal](https://app.fabric.microsoft.com)
2. Click **+ New** → **Lakehouse**
3. Name it `lkh_rayfin`
4. Once created, you'll see an empty Lakehouse with **Tables** and **Files** sections

> 💡 The Lakehouse is your data lake + data warehouse in one. It provides a SQL analytics endpoint automatically.

---

### Step 2 — Load the Public Holidays table

1. Inside the Lakehouse, click **Get data** → **New table**
2. Use the [Azure Open Datasets - Public Holidays](https://learn.microsoft.com/en-us/azure/open-datasets/dataset-public-holidays) dataset
3. Load it as a table named `publicholidays`
4. Verify the data looks like this:

| countryOrRegion | holidayName | normalizeHolidayName | isPaidTimeOff | countryRegionCode | date |
|-----------------|-------------|---------------------|---------------|-------------------|------|
| Australia | New Year's Day | New Year's Day | NULL | AU | 1975-01-01 |
| Canada | New Year's Day | New Year's Day | NULL | CA | 1975-01-01 |
| United States | New Year's Day | New Year's Day | NULL | US | 1975-01-01 |

> ✅ You should see ~1,000+ rows across 8+ countries spanning multiple decades.

---

### Step 3 — Create a Semantic Model

1. Open the Lakehouse's **SQL analytics endpoint**
2. Click **New semantic model** from the toolbar
3. Name it `sm_rayfin`
4. Select the `publicholidays` table and confirm
5. The model will appear in your workspace — click on it to open
6. From the URL, note your IDs:
   ```
   https://app.powerbi.com/onelake/details/{WORKSPACE_ID}/dataset/{ITEM_ID}/...
   ```

> 🎯 You'll need the **Workspace ID** and **Semantic Model Item ID** for the app configuration.

---

### Step 4 — Create the Rayfin App

### Step 4 — Create the Fabric App

1. In your Fabric workspace, click **+ New** → **Fabric App**
2. Name it (e.g. `Business-Export-App`)
3. Once created, open it — you'll see a **Getting Started** page with instructions
4. Follow **Step 2** from that page — run this command in your terminal:

```bash
npm create @microsoft/rayfin@latest -- "Your-App-Name" --workspace "your-workspace-name"
```

This scaffolds the project locally and registers it with the Fabric App backend in your workspace.

---

### Step 5 — Clone & Configure

```bash
# Clone the repository
git clone https://github.com/<your-org>/public-holidays-explorer.git
cd public-holidays-explorer

# Install dependencies
npm install
```

**Copy template files and fill in your values:**

```bash
cp fabric.template.yaml fabric.yaml
cp rayfin/.env.template rayfin/.env
cp rayfin/.deployments.template.json rayfin/.deployments.json
```

**Edit `fabric.yaml`** with your semantic model IDs:

```yaml
activeProfile: default
profiles:
  default:
    semanticModels:
      holidaysModel:
        workspaceId: <your-workspace-id>
        itemId: <your-semantic-model-item-id>
```

**Bootstrap everything with Rayfin:**

```bash
npx rayfin up --workspace-id <your-workspace-id>
```

This will:
- Register/update the app in Fabric
- Populate `.env.local` with runtime variables
- Build and deploy the app
- Return your live hosting URL

---

### Step 6 — Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

To test inside the Fabric portal embed:

```bash
npm run test:fabric
```

---

### Step 7 — Deploy

Whenever you're ready to push updates:

```bash
npx rayfin up
```

---

## Project Structure

```
├── src/
│   ├── App.tsx                      # Root component
│   ├── components/
│   │   ├── HolidaysTable.tsx        # Main table with filters + tab navigation
│   │   ├── SummaryCards.tsx         # KPI cards (totals, countries, date range)
│   │   ├── HolidaysChart.tsx        # Recharts bar visualizations
│   │   ├── HolidaysCalendar.tsx     # Interactive calendar view
│   │   ├── CountryComparator.tsx    # Side-by-side country comparison
│   │   ├── DataAgentChat.tsx        # AI chat floating widget
│   │   └── ExportButtons.tsx        # CSV/TSV export with clipboard fallback
│   ├── hooks/
│   │   ├── use-semantic-model-query.ts  # DAX query hook with caching
│   │   ├── use-auth.tsx             # Fabric auth context & provider
│   │   └── use-theme.ts            # Dark/light mode detection
│   ├── lib/
│   │   ├── fabric-client.ts        # Fabric SDK singleton
│   │   └── rayfin-client.ts        # Rayfin client singleton
│   └── services/
│       └── rayfin-auth.service.ts   # Auth service adapter
├── rayfin/
│   ├── rayfin.yml                   # Rayfin app configuration
│   └── functions/
│       └── src/function_app.ts      # Data Agent proxy (server-side)
├── fabric.template.yaml             # Template — copy to fabric.yaml
├── .env.template.local              # Template — auto-generated on deploy
└── vite.config.ts                   # Vite + Tailwind + LNA middleware
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with Rayfin env preloading |
| `npm run build` | Production build (generates Fabric types + Vite bundle) |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:fabric` | Open app embedded in Fabric portal |
| `npm run preview` | Preview production build locally |
| `npx rayfin up` | Build & deploy to Fabric |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React 19 + TypeScript 5.7 |
| **Build** | Vite 7 + SWC |
| **Styling** | Tailwind CSS 4.2 |
| **Charts** | Recharts 3.8 |
| **Data** | Fabric SDK (`@microsoft/fabric-app-data`) |
| **Auth** | Rayfin + Fabric Auth Provider |

| **Testing** | Vitest + Testing Library |
| **Animations** | Framer Motion 12 |
| **Icons** | Lucide React |

---

## Environment Variables

> ⚠️ These are auto-populated by `npx rayfin up` — **never commit actual values**.

| Variable | Description |
|----------|-------------|
| `VITE_RAYFIN_API_URL` | Rayfin backend endpoint |
| `VITE_RAYFIN_PUBLISHABLE_KEY` | Public key for client-side auth |
| `VITE_FABRIC_ITEM_ID` | Rayfin app item ID in Fabric |
| `VITE_FABRIC_WORKSPACE_ID` | Fabric workspace ID |
| `VITE_FABRIC_TENANT_ID` | Entra ID tenant |
| `VITE_FABRIC_PORTAL_URL` | Fabric portal base URL |

---

## 🗺️ Roadmap

| Feature | Status | Description |
|---------|--------|-------------|
| 🤖 **AI Data Agent** | 🔜 Coming soon | Floating chat widget powered by Fabric Data Agent — ask natural language questions about the holiday data |
| 🌐 **Multi-language** | 📋 Planned | i18n support for holiday names and UI |
| 📊 **Custom DAX** | 📋 Planned | Let users write and execute custom DAX queries |
| 🔔 **Alerts** | 💡 Idea | Notify users about upcoming holidays in selected countries |

---

## Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
