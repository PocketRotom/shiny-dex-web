# ✨ ShinyDex Web

A sleek, responsive, and feature-complete personal Shiny Pokémon Dex web application built with **React**, **Next.js (App Router)**, **Tailwind CSS**, and **MySQL**, designed for self-hosting with **PM2** on PC and mobile browsers.

---

## 🌟 Features

- 📦 **PC Boxes System**: Classic 30-Pokémon storage boxes (5 rows × 6 columns) matching in-game PC boxes and spreadsheet tracking (#001 Bulbasaur to #1025 Pecharunt across 35 boxes).
- 🎨 **Visual Quality Status Colors**:
  - 🟩 **Green**: Obtained Good (User Trainer)
  - 🟨 **Light Yellow**: Obtained Meh
  - 🟧 **Orange**: Obtained Not Mine (Other Trainer)
  - 🟦 **Blue**: Event / Distribution
  - ⬛ **Dark Gray**: Shiny Locked
  - ⬜ **Translucent**: Missing
- 🔍 **National Pokédex View**: Search by name or number with multi-generation (Gen 1-9), type (18 types), and ownership status filters. Toggle between Card Grid and Compact Table.
- 📊 **Statistics Dashboard**: Total completion %, breakdown by status, generation progress bars, game distributions, and trainer collections.
- 👤 **Trainers & Games Management**: Register trainer profiles (OT names, Trainer ID codes, origin games) and track shiny counts per save.
- 📝 **Capture Details Modal**: Register/edit shiny details (Trainer, Game, Nickname, Date Obtained, hunting method notes, status tags, and shiny lock warning).
- 🔄 **Excel Migration & JSON Backups**: One-click import from `_Shinies.xlsx` and JSON backup/restore.
- 🌓 **Dark & Light Mode**: Seamless dark and light theme switching with persistent settings.
- 📱 **Mobile & Desktop Optimized**: Responsive layout with mobile bottom navigation and touch-optimized boxes.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure MySQL Database
Copy `.env.example` to `.env` and set your MySQL connection string:
```bash
cp .env.example .env
```
Edit `.env`:
```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE_NAME"
```

### 3. Initialize Database & Import Data
Push the schema to MySQL, seed all 1025 Pokémon species, and import your `_Shinies.xlsx` tracker data:
```bash
npm run db:setup
```
*(Or run individually: `npm run db:push`, `npm run db:seed`, `npm run db:import-excel`)*

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🖥️ Production & PM2 Self-Hosting

### Build Application
```bash
npm run build
```

### Start with PM2
```bash
pm2 start ecosystem.config.js
```

### Useful PM2 Commands
```bash
# Check status
pm2 status

# View logs
pm2 logs shiny-dex-web

# Restart
pm2 restart shiny-dex-web

# Save process list for server reboots
pm2 save
```

---

## 🗄️ Database Schema

- **`Pokemon`**: Species data (ID, name, slug, types, generation, shiny lock flag, official sprite URLs).
- **`Game`**: Origin games (XY/ORAS, SM, LGO, SS, BDSP, PLA, SV, LZA, GO, etc.).
- **`Trainer`**: Trainer profiles (OT name, Trainer ID code, primary game).
- **`OwnedPokemon`**: Shiny capture records (pokemonId, trainerId, gameId, nickname, date, status, notes).
- **`AppConfig`**: App settings (theme, defaults, preferences).

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Generates Prisma client and builds for production |
| `npm run start` | Starts the production server |
| `npm run db:push` | Pushes Prisma schema changes directly to MySQL |
| `npm run db:seed` | Seeds 1025 Pokémon species and default games into MySQL |
| `npm run db:import-excel` | Imports all 673 shinies and trainers from `_Shinies.xlsx` |
| `npm run db:setup` | Complete database push, seed, and Excel migration |
