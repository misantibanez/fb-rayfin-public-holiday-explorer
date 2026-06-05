import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface HolidayRow {
    countryOrRegion: string;
    holidayName: string;
    date: string;
}

interface HolidaysChartProps {
    rows: HolidayRow[];
}

const COLORS = ["#2563eb", "#7c3aed", "#db2777", "#ea580c", "#16a34a", "#0891b2", "#4f46e5", "#c026d3", "#65a30d", "#dc2626"];

export function HolidaysChart({ rows }: HolidaysChartProps) {
    const [view, setView] = useState<"country" | "month">("country");

    const countryData = useMemo(() => {
        const counts: Record<string, number> = {};
        rows.forEach((r) => { counts[r.countryOrRegion] = (counts[r.countryOrRegion] || 0) + 1; });
        return Object.entries(counts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 20);
    }, [rows]);

    const monthData = useMemo(() => {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const counts = new Array(12).fill(0);
        rows.forEach((r) => {
            const m = new Date(r.date).getMonth();
            if (!isNaN(m)) counts[m]++;
        });
        return months.map((name, i) => ({ name, count: counts[i] }));
    }, [rows]);

    const chartData = view === "country" ? countryData : monthData;

    return (
        <div className="flex flex-col gap-4">
            <div className="flex gap-2">
                <button
                    onClick={() => setView("country")}
                    className={`px-3 py-1.5 text-sm rounded-md border ${view === "country" ? "bg-primary text-primary-foreground border-primary" : "bg-background border-input text-muted-foreground hover:bg-accent"}`}
                >
                    By Country (Top 20)
                </button>
                <button
                    onClick={() => setView("month")}
                    className={`px-3 py-1.5 text-sm rounded-md border ${view === "month" ? "bg-primary text-primary-foreground border-primary" : "bg-background border-input text-muted-foreground hover:bg-accent"}`}
                >
                    By Month
                </button>
            </div>

            <div className="rounded-lg bg-card border border-border p-4 shadow-sm">
                <h3 className="text-sm font-medium text-muted-foreground mb-4">
                    {view === "country" ? "Holidays per Country (Top 20)" : "Holidays per Month"}
                </h3>
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: view === "country" ? 80 : 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11 }}
                            angle={view === "country" ? -45 : 0}
                            textAnchor={view === "country" ? "end" : "middle"}
                            height={view === "country" ? 100 : 30}
                        />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                            contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "12px" }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                            {chartData.map((_, index) => (
                                <Cell key={index} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
