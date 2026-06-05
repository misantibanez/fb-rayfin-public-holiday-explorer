import { useMemo, useState } from "react";

interface HolidayRow {
    countryOrRegion: string;
    holidayName: string;
    date: string;
}

interface HolidaysCalendarProps {
    rows: HolidayRow[];
}

export function HolidaysCalendar({ rows }: HolidaysCalendarProps) {
    const years = useMemo(() => {
        const yrs = rows.map((r) => new Date(r.date).getFullYear()).filter((y) => !isNaN(y));
        return [...new Set(yrs)].sort((a, b) => a - b);
    }, [rows]);

    const [selectedYear, setSelectedYear] = useState(() => years[0] || new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(0);

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const holidaysByDay = useMemo(() => {
        const map: Record<string, HolidayRow[]> = {};
        rows.forEach((r) => {
            const d = new Date(r.date);
            if (d.getFullYear() === selectedYear && d.getMonth() === selectedMonth) {
                const key = d.getDate().toString();
                if (!map[key]) map[key] = [];
                map[key].push(r);
            }
        });
        return map;
    }, [rows, selectedYear, selectedMonth]);

    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const firstDayOfWeek = new Date(selectedYear, selectedMonth, 1).getDay();

    const calendarDays = useMemo(() => {
        const days: (number | null)[] = [];
        for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
        for (let d = 1; d <= daysInMonth; d++) days.push(d);
        return days;
    }, [daysInMonth, firstDayOfWeek]);

    const [tooltipDay, setTooltipDay] = useState<number | null>(null);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex gap-3 items-center">
                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                >
                    {years.map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
                <div className="flex gap-1 flex-wrap">
                    {months.map((m, i) => (
                        <button
                            key={m}
                            onClick={() => setSelectedMonth(i)}
                            className={`px-2 py-1 text-xs rounded-md border ${selectedMonth === i ? "bg-primary text-primary-foreground border-primary" : "bg-background border-input text-muted-foreground hover:bg-accent"}`}
                        >
                            {m.slice(0, 3)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="rounded-lg bg-card border border-border p-4 shadow-sm">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                    {months[selectedMonth]} {selectedYear}
                </h3>
                <div className="grid grid-cols-7 gap-1">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                        <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
                    ))}
                    {calendarDays.map((day, i) => {
                        if (day === null) return <div key={`empty-${i}`} />;
                        const holidays = holidaysByDay[day.toString()];
                        const hasHoliday = holidays && holidays.length > 0;
                        return (
                            <div
                                key={day}
                                onMouseEnter={() => hasHoliday && setTooltipDay(day)}
                                onMouseLeave={() => setTooltipDay(null)}
                                className={`relative p-1 text-center rounded-md text-sm cursor-default min-h-[40px] flex flex-col items-center justify-center ${hasHoliday ? "bg-primary/10 border border-primary/30 font-semibold text-primary" : "hover:bg-accent"}`}
                            >
                                <span>{day}</span>
                                {hasHoliday && (
                                    <span className="text-[9px] text-primary/70 leading-tight truncate w-full px-0.5">
                                        {holidays.length} {holidays.length === 1 ? "holiday" : "holidays"}
                                    </span>
                                )}
                                {tooltipDay === day && hasHoliday && (
                                    <div className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-1 bg-popover border border-border rounded-md shadow-lg p-2 min-w-[180px] text-left">
                                        {holidays.map((h, j) => (
                                            <div key={j} className="text-xs py-0.5">
                                                <span className="font-medium">{h.holidayName}</span>
                                                <span className="text-muted-foreground ml-1">({h.countryOrRegion})</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* List of holidays this month */}
            <div className="rounded-lg bg-card border border-border p-4 shadow-sm">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    Holidays in {months[selectedMonth]} {selectedYear}
                </h3>
                {Object.keys(holidaysByDay).length === 0 ? (
                    <p className="text-sm text-muted-foreground">No holidays found this month.</p>
                ) : (
                    <div className="grid gap-1 max-h-[300px] overflow-auto">
                        {Object.entries(holidaysByDay)
                            .sort(([a], [b]) => Number(a) - Number(b))
                            .map(([day, holidays]) =>
                                holidays.map((h, j) => (
                                    <div key={`${day}-${j}`} className="flex items-center gap-3 text-sm py-1 border-b border-border last:border-0">
                                        <span className="font-mono text-xs text-muted-foreground w-6 text-right">{day}</span>
                                        <span className="font-medium">{h.holidayName}</span>
                                        <span className="text-muted-foreground text-xs">({h.countryOrRegion})</span>
                                    </div>
                                ))
                            )}
                    </div>
                )}
            </div>
        </div>
    );
}
