"use client";

import { useState, useEffect } from "react";
import { useShinyDex } from "@/context/ShinyDexContext";
import { Database, FileSpreadsheet, Download, Upload, CheckCircle2, AlertCircle, RefreshCw, Server, Loader2 } from "lucide-react";

export default function SettingsPage() {
  const { refreshData } = useShinyDex();
  const [dbHealth, setDbHealth] = useState<{
    connected: boolean;
    latencyMs?: number;
    database?: string;
    stats?: {
      pokemonCount: number;
      ownedCount: number;
      trainersCount: number;
      gamesCount: number;
    };
    error?: string;
  } | null>(null);

  const [checkingDb, setCheckingDb] = useState(true);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: boolean; message: string } | null>(null);

  const checkDatabase = async () => {
    setCheckingDb(true);
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setDbHealth(data);
    } catch (err: any) {
      setDbHealth({ connected: false, error: err.message });
    } finally {
      setCheckingDb(false);
    }
  };

  useEffect(() => {
    checkDatabase();
  }, []);

  const handleImportExcel = async () => {
    setImporting(true);
    setImportResult(null);
    try {
      const res = await fetch("/api/import-excel", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setImportResult({ success: true, message: data.message });
        await Promise.all([checkDatabase(), refreshData()]);
      } else {
        setImportResult({ success: false, message: data.error || "Import failed" });
      }
    } catch (err: any) {
      setImportResult({ success: false, message: err.message });
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/import-excel", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setImportResult({ success: true, message: data.message });
        await Promise.all([checkDatabase(), refreshData()]);
      } else {
        setImportResult({ success: false, message: data.error || "File import failed" });
      }
    } catch (err: any) {
      setImportResult({ success: false, message: err.message });
    } finally {
      setImporting(false);
    }
  };

  const handleExportBackup = async () => {
    try {
      const [owned, trainers, games] = await Promise.all([
        fetch("/api/owned").then((r) => r.json()),
        fetch("/api/trainers").then((r) => r.json()),
        fetch("/api/games").then((r) => r.json()),
      ]);

      const backup = {
        exportedAt: new Date().toISOString(),
        version: "1.0",
        owned: owned.data,
        trainers: trainers.data,
        games: games.data,
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shiny-dex-backup-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Backup export failed:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Settings & Database
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure your MySQL database connection, import spreadsheet data, and manage backups.
        </p>
      </div>

      {/* Database Connection Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">MariaDB / MySQL Database</h2>
              <p className="text-xs text-slate-500">External database server connection</p>
            </div>
          </div>

          <button
            onClick={checkDatabase}
            disabled={checkingDb}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingDb ? "animate-spin" : ""}`} />
            <span>Test Connection</span>
          </button>
        </div>

        {checkingDb ? (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
            <span>Testing database connection...</span>
          </div>
        ) : dbHealth?.connected ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>Connected to {dbHealth.database || "Database"} ({dbHealth.latencyMs}ms latency)</span>
            </div>

            {dbHealth.stats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-emerald-500/20 text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Pokémon Species</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{dbHealth.stats.pokemonCount}</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Shinies Registered</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{dbHealth.stats.ownedCount}</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Trainers</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{dbHealth.stats.trainersCount}</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">Games</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{dbHealth.stats.gamesCount}</strong>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
              <span>Database Offline (Using Local Excel / Memory Data)</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              To connect to your external MySQL server, set your <code className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 rounded font-mono text-amber-600 dark:text-amber-400">DATABASE_URL</code> in <code className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-800 rounded font-mono">.env</code>:
            </p>
            <pre className="p-2.5 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs overflow-x-auto">
              DATABASE_URL=&quot;mysql://user:password@hostname:3306/shiny_dex&quot;
            </pre>
            <p className="text-[11px] text-slate-500">
              Then run <code className="font-mono text-amber-400">npm run db:setup</code> to push tables and seed data automatically.
            </p>
          </div>
        )}
      </div>

      {/* Excel Data Import Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">_Shinies.xlsx Tracker Import</h2>
            <p className="text-xs text-slate-500">Import shinies and trainer profiles from your spreadsheet</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">
          This reads your <code className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-amber-500 font-bold">_Shinies.xlsx</code> file and populates all 673 shinies, 12 trainer profiles, and games.
        </p>

        {importResult && (
          <div
            className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
              importResult.success
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300"
            }`}
          >
            {importResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            )}
            <span>{importResult.message}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleImportExcel}
            disabled={importing}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-colors disabled:opacity-50"
          >
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            <span>{importing ? "Importing Data..." : "Import from _Shinies.xlsx"}</span>
          </button>

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer transition-colors border border-slate-200 dark:border-slate-700">
            <Upload className="w-4 h-4" />
            <span>Upload Other .xlsx File</span>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
              disabled={importing}
            />
          </label>
        </div>
      </div>

      {/* Backup & Export Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Backup & JSON Export</h2>
            <p className="text-xs text-slate-500">Download a complete JSON snapshot of your collection</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">
          Create a full offline JSON backup containing all registered shiny Pokémon, trainer profiles, notes, and dates.
        </p>

        <button
          onClick={handleExportBackup}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950 text-xs font-bold shadow-md hover:opacity-90 transition-opacity"
        >
          <Download className="w-4 h-4" />
          <span>Export Collection (.json)</span>
        </button>
      </div>

      {/* Self-Hosting with PM2 Reference Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center gap-2.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
          <Server className="w-4 h-4 text-indigo-500" />
          <span>Self-Hosting with PM2</span>
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Running on your server with PM2
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          To build and run this app in the background with PM2:
        </p>
        <pre className="p-3 rounded-2xl bg-slate-900 text-slate-200 font-mono text-xs overflow-x-auto space-y-1">
          <div># 1. Build the production application</div>
          <div className="text-amber-400">npm run build</div>
          <div className="pt-1"># 2. Start using the bundled PM2 ecosystem config</div>
          <div className="text-emerald-400">pm2 start ecosystem.config.js</div>
          <div className="pt-1"># 3. Save PM2 state for automatic reboot persistence</div>
          <div className="text-amber-400">pm2 save</div>
        </pre>
      </div>
    </div>
  );
}
