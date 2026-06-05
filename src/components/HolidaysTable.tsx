import { useState, useMemo } from "react";
import { useSemanticModelQuery } from "@/hooks/use-semantic-model-query";
import { ExportButtons } from "./ExportButtons";
import { SummaryCards } from "./SummaryCards";
import { HolidaysChart } from "./HolidaysChart";
import { HolidaysCalendar } from "./HolidaysCalendar";
import { CountryComparator } from "./CountryComparator";

const DAX_QUERY = `EVALUATE TOPN(5000, publicholidays, publicholidays[date], ASC)`;

interface HolidayRow {
    [key: string]: string | null;
    countryOrRegion: string;
    holidayName: string;
    normalizeHolidayName: string;
    isPaidTimeOff: string | null;
    countryRegionCode: string;
    date: string;
}

/** Find a column index by matching the end of the column name (handles prefixed names like "table[col]") */
function findColIndex(columns: string[], field: string): number {
    // Try exact match first
    let idx = columns.indexOf(field);
    if (idx !== -1) return idx;
    // Try with table prefix pattern: tableName[field]
    idx = columns.findIndex((c) => c.endsWith(`[${field}]`));
    if (idx !== -1) return idx;
    // Try case-insensitive
    const lower = field.toLowerCase();
    idx = columns.findIndex((c) => c.toLowerCase() === lower || c.toLowerCase().endsWith(`[${lower}]`));
    return idx;
}

export function HolidaysTable() {
    const { data, isLoading, error, refetch } = useSemanticModelQuery({
        connection: "holidaysModel",
        query: DAX_QUERY,
    });

    const [countryFilter, setCountryFilter] = useState("");
    const [holidayFilter, setHolidayFilter] = useState("");
    const [yearFilter, setYearFilter] = useState("");
    const [searchText, setSearchText] = useState("");
    const [activeTab, setActiveTab] = useState<"table" | "charts" | "calendar" | "compare">("table");

    const rows: HolidayRow[] = useMemo(() => {
        if (data?.status !== "success") return [];
        const table = data.table;
        const colNames = table.columns.map((c) => c.name);

        // Resolve column indices once
        const iCountry = findColIndex(colNames, "countryOrRegion");
        const iHoliday = findColIndex(colNames, "holidayName");
        const iNormalized = findColIndex(colNames, "normalizeHolidayName");
        const iPaid = findColIndex(colNames, "isPaidTimeOff");
        const iCode = findColIndex(colNames, "countryRegionCode");
        const iDate = findColIndex(colNames, "date");

        return table.rows.map((row) => ({
            countryOrRegion: iCountry >= 0 ? String(row[iCountry] ?? "") : "",
            holidayName: iHoliday >= 0 ? String(row[iHoliday] ?? "") : "",
            normalizeHolidayName: iNormalized >= 0 ? String(row[iNormalized] ?? "") : "",
            isPaidTimeOff: iPaid >= 0 && row[iPaid] != null ? String(row[iPaid]) : null,
            countryRegionCode: iCode >= 0 ? String(row[iCode] ?? "") : "",
            date: iDate >= 0 ? String(row[iDate] ?? "") : "",
        }));
    }, [data]);

    const countries = useMemo(() => [...new Set(rows.map((r) => r.countryOrRegion))].sort(), [rows]);
    const holidays = useMemo(() => [...new Set(rows.map((r) => r.holidayName))].sort(), [rows]);
    const years = useMemo(() => {
        const yrs = rows.map((r) => new Date(r.date).getFullYear()).filter((y) => !isNaN(y));
        return [...new Set(yrs)].sort((a, b) => a - b);
    }, [rows]);

    const filteredRows = useMemo(() => {
        const search = searchText.toLowerCase().trim();
        return rows.filter((r) => {
            if (countryFilter && r.countryOrRegion !== countryFilter) return false;
            if (holidayFilter && r.holidayName !== holidayFilter) return false;
            if (yearFilter && !r.date.startsWith(yearFilter)) return false;
            if (search) {
                const match = r.countryOrRegion.toLowerCase().includes(search)
                    || r.holidayName.toLowerCase().includes(search)
                    || r.normalizeHolidayName.toLowerCase().includes(search)
                    || r.countryRegionCode.toLowerCase().includes(search)
                    || r.date.includes(search);
                if (!match) return false;
            }
            return true;
        });
    }, [rows, countryFilter, holidayFilter, yearFilter, searchText]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-sm text-muted-foreground">Loading holidays data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-md border border-destructive p-4">
                <p className="text-sm text-destructive">Error loading data: {error.message}</p>
                <button onClick={refetch} className="mt-2 text-xs text-primary underline">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            {/* KPI Summary Cards */}
            <SummaryCards rows={rows} filteredRows={filteredRows} />

            {/* Search + Filters */}
            <div className="flex flex-wrap gap-3 rounded-lg bg-card p-4 shadow-sm border border-border">
                <div className="flex flex-col gap-1 flex-1 min-w-[200px]">
                    <label className="text-xs font-medium text-muted-foreground">Search</label>
                    <input
                        type="text"
                        placeholder="Search across all fields..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                    />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Country</label>
                    <select
                        value={countryFilter}
                        onChange={(e) => setCountryFilter(e.target.value)}
                        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                    >
                        <option value="">All countries</option>
                        {countries.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Holiday</label>
                    <select
                        value={holidayFilter}
                        onChange={(e) => setHolidayFilter(e.target.value)}
                        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                    >
                        <option value="">All holidays</option>
                        {holidays.map((h) => (
                            <option key={h} value={h}>{h}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-muted-foreground">Year</label>
                    <select
                        value={yearFilter}
                        onChange={(e) => setYearFilter(e.target.value)}
                        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                    >
                        <option value="">All years</option>
                        {years.map((y) => (
                            <option key={y} value={String(y)}>{y}</option>
                        ))}
                    </select>
                </div>
                <div className="flex items-end">
                    <button
                        onClick={() => { setCountryFilter(""); setHolidayFilter(""); setYearFilter(""); setSearchText(""); }}
                        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent"
                    >
                        Clear filters
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b border-border">
                {([["table", "Table"], ["charts", "Charts"], ["calendar", "Calendar"], ["compare", "Compare Countries"]] as const).map(([key, label]) => (
                    <button
                        key={key}
                        onClick={() => setActiveTab(key)}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === "table" && (
                <>
                    {/* Summary + Export */}
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                            Showing {Math.min(filteredRows.length, 200)} of {filteredRows.length} filtered ({rows.length} total)
                        </span>
                        <ExportButtons data={filteredRows} filename="public_holidays" />
                    </div>

                    {/* Table */}
                    <div className="overflow-auto rounded-lg border border-border shadow-sm">
                        <table className="w-full text-sm">
                            <thead className="bg-muted">
                                <tr>
                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Country</th>
                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Code</th>
                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Holiday</th>
                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Normalized Name</th>
                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Paid Time Off</th>
                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRows.slice(0, 200).map((row, i) => (
                                    <tr key={i} className="border-t border-border hover:bg-hover">
                                        <td className="px-4 py-2">{row.countryOrRegion}</td>
                                        <td className="px-4 py-2">{row.countryRegionCode}</td>
                                        <td className="px-4 py-2">{row.holidayName}</td>
                                        <td className="px-4 py-2">{row.normalizeHolidayName}</td>
                                        <td className="px-4 py-2">{row.isPaidTimeOff ?? "NULL"}</td>
                                        <td className="px-4 py-2">{row.date ? new Date(row.date).toLocaleDateString() : ""}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredRows.length > 200 && (
                            <div className="border-t border-border bg-muted px-4 py-2 text-center text-xs text-muted-foreground">
                                Showing first 200 rows. Export to see all {filteredRows.length} records.
                            </div>
                        )}
                    </div>
                </>
            )}

            {activeTab === "charts" && (
                <HolidaysChart rows={filteredRows} />
            )}

            {activeTab === "calendar" && (
                <HolidaysCalendar rows={filteredRows} />
            )}

            {activeTab === "compare" && (
                <CountryComparator rows={rows} countries={countries} />
            )}
        </div>
    );
}
