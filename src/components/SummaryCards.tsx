import { useMemo } from "react";

interface HolidayRow {
    countryOrRegion: string;
    holidayName: string;
    date: string;
    isPaidTimeOff: string | null;
}

interface SummaryCardsProps {
    rows: HolidayRow[];
    filteredRows: HolidayRow[];
}

export function SummaryCards({ rows, filteredRows }: SummaryCardsProps) {
    const stats = useMemo(() => {
        const countries = new Set(rows.map((r) => r.countryOrRegion));
        const uniqueHolidays = new Set(rows.map((r) => r.holidayName));
        const years = rows.map((r) => new Date(r.date).getFullYear()).filter((y) => !isNaN(y));
        const minYear = Math.min(...years);
        const maxYear = Math.max(...years);
        const paidCount = rows.filter((r) => r.isPaidTimeOff === "true" || r.isPaidTimeOff === "True").length;

        return {
            totalRecords: rows.length,
            countries: countries.size,
            uniqueHolidays: uniqueHolidays.size,
            yearRange: years.length > 0 ? `${minYear}–${maxYear}` : "N/A",
            paidTimeOff: paidCount,
            filteredCount: filteredRows.length,
        };
    }, [rows, filteredRows]);

    const cards = [
        { label: "Total Records", value: stats.totalRecords.toLocaleString(), icon: "📊" },
        { label: "Countries", value: stats.countries.toString(), icon: "🌍" },
        { label: "Unique Holidays", value: stats.uniqueHolidays.toString(), icon: "🎉" },
        { label: "Year Range", value: stats.yearRange, icon: "📅" },
        { label: "Paid Time Off", value: stats.paidTimeOff.toLocaleString(), icon: "💰" },
        { label: "Filtered", value: stats.filteredCount.toLocaleString(), icon: "🔍" },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {cards.map((card) => (
                <div key={card.label} className="rounded-lg bg-card border border-border p-3 shadow-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-lg">{card.icon}</span>
                        <div>
                            <p className="text-xs text-muted-foreground">{card.label}</p>
                            <p className="text-lg font-semibold text-foreground">{card.value}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
