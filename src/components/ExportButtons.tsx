import { useState } from "react";

interface ExportButtonsProps {
    data: Record<string, string | number | boolean | null>[];
    filename: string;
}

export function ExportButtons({ data, filename }: ExportButtonsProps) {
    const [toast, setToast] = useState<string | null>(null);

    const showToast = (msg: string) => {
        setToast(msg);
        setTimeout(() => setToast(null), 4000);
    };

    const buildCSV = () => {
        if (data.length === 0) return "";
        const headers = Object.keys(data[0]);
        const csvRows = [
            headers.join(","),
            ...data.map((row) =>
                headers.map((h) => {
                    const val = String(row[h] ?? "");
                    return val.includes(",") || val.includes('"') || val.includes("\n")
                        ? `"${val.replace(/"/g, '""')}"`
                        : val;
                }).join(",")
            ),
        ];
        return csvRows.join("\n");
    };

    const buildTSV = () => {
        if (data.length === 0) return "";
        const headers = Object.keys(data[0]);
        const tsvRows = [
            headers.join("\t"),
            ...data.map((row) =>
                headers.map((h) => String(row[h] ?? "").replace(/\t/g, " ").replace(/\n/g, " ")).join("\t")
            ),
        ];
        return tsvRows.join("\n");
    };

    const exportViaPopup = (content: string, fname: string, hint: string) => {
        const popup = window.open("about:blank", "_blank");
        if (!popup) {
            showToast("Popup blocked. Allow popups for this site.");
            return;
        }

        // Write a page with the content in a textarea + auto-copy attempt
        const escaped = content.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        popup.document.write(`<!DOCTYPE html>
<html><head><title>${fname}</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 20px; }
  textarea { width: 100%; height: 70vh; font-family: monospace; font-size: 12px; }
  .success { color: green; font-weight: bold; }
  .manual { color: #555; }
  button { padding: 8px 16px; font-size: 14px; cursor: pointer; margin-right: 8px; }
</style>
</head><body>
<h3>${fname}</h3>
<p id="status" class="manual">Loading...</p>
<button id="copyBtn">Copy to Clipboard</button>
<button id="selectBtn">Select All</button>
<p class="manual">${hint}</p>
<textarea id="content" readonly>${escaped}</textarea>
<script>
  var ta = document.getElementById("content");
  var status = document.getElementById("status");

  function tryCopy() {
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    try {
      var ok = document.execCommand("copy");
      if (ok) {
        status.className = "success";
        status.textContent = "Copied to clipboard! You can paste now.";
        return true;
      }
    } catch(e) {}
    // Try modern API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(function() {
        status.className = "success";
        status.textContent = "Copied to clipboard! You can paste now.";
      }).catch(function() {
        status.textContent = "Auto-copy failed. Text is selected — press Ctrl+C to copy.";
      });
    } else {
      status.textContent = "Auto-copy failed. Text is selected — press Ctrl+C to copy.";
    }
    return false;
  }

  document.getElementById("copyBtn").onclick = tryCopy;
  document.getElementById("selectBtn").onclick = function() {
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    status.textContent = "All text selected. Press Ctrl+C to copy.";
  };

  // Auto-attempt on load
  setTimeout(tryCopy, 300);
<\/script>
</body></html>`);
        popup.document.close();
    };

    const copyCSV = () => {
        if (data.length === 0) return;
        const csv = buildCSV();
        exportViaPopup(csv, `${filename}.csv`, "Paste into a text editor and save as .csv, or paste directly into Excel.");
    };

    const copyForExcel = () => {
        if (data.length === 0) return;
        const tsv = buildTSV();
        exportViaPopup(tsv, `${filename}_excel.txt`, "Paste directly into Excel (Ctrl+V) — columns will align automatically.");
    };

    return (
        <div className="flex gap-2 items-center">
            <button
                onClick={copyCSV}
                disabled={data.length === 0}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
                <ExportIcon />
                Export CSV
            </button>
            <button
                onClick={copyForExcel}
                disabled={data.length === 0}
                className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground border border-border hover:bg-accent disabled:opacity-50"
            >
                <ExportIcon />
                Export for Excel
            </button>
            {toast && (
                <span className="ml-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-1.5">
                    {toast}
                </span>
            )}
        </div>
    );
}

function ExportIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="2" width="6" height="4" rx="1" />
            <path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" />
        </svg>
    );
}
