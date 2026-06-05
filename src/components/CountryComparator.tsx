import { useMemo, useState } from "react";

interface HolidayRow {
    countryOrRegion: string;
    holidayName: string;
    normalizeHolidayName: string;
    date: string;
}

interface CountryComparatorProps {
    rows: HolidayRow[];
    countries: string[];
}

export function CountryComparator({ rows, countries }: CountryComparatorProps) {
    const [countryA, setCountryA] = useState("");
    const [countryB, setCountryB] = useState("");
    const [countryC, setCountryC] = useState("");

    const selectedCountries = [countryA, countryB, countryC].filter(Boolean);

    const comparison = useMemo(() => {
        if (selectedCountries.length < 2) return null;

        // Group holidays by normalized name for each selected country
        const holidaysByCountry: Record<string, Set<string>> = {};
        selectedCountries.forEach((c) => {
            holidaysByCountry[c] = new Set();
        });

        rows.forEach((r) => {
            if (selectedCountries.includes(r.countryOrRegion)) {
                holidaysByCountry[r.countryOrRegion].add(r.normalizeHolidayName || r.holidayName);
            }
        });

        // Find shared holidays (present in ALL selected countries)
        const allHolidays = new Set<string>();
        Object.values(holidaysByCountry).forEach((set) => set.forEach((h) => allHolidays.add(h)));

        const shared: string[] = [];
        const unique: Record<string, string[]> = {};
        selectedCountries.forEach((c) => { unique[c] = []; });

        allHolidays.forEach((h) => {
            const countriesWithHoliday = selectedCountries.filter((c) => holidaysByCountry[c].has(h));
            if (countriesWithHoliday.length === selectedCountries.length) {
                shared.push(h);
            } else {
                countriesWithHoliday.forEach((c) => {
                    unique[c].push(h);
                });
            }
        });

        return { shared: shared.sort(), unique, holidaysByCountry };
    }, [rows, selectedCountries]);

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-lg bg-card border border-border p-4 shadow-sm">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Select 2-3 countries to compare</h3>
                <div className="flex flex-wrap gap-3">
                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-muted-foreground">Country A</label>
                        <select
                            value={countryA}
                            onChange={(e) => setCountryA(e.target.value)}
                            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm min-w-[160px]"
                        >
                            <option value="">Select...</option>
                            {countries.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-muted-foreground">Country B</label>
                        <select
                            value={countryB}
                            onChange={(e) => setCountryB(e.target.value)}
                            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm min-w-[160px]"
                        >
                            <option value="">Select...</option>
                            {countries.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-muted-foreground">Country C (optional)</label>
                        <select
                            value={countryC}
                            onChange={(e) => setCountryC(e.target.value)}
                            className="rounded-md border border-input bg-background px-3 py-1.5 text-sm min-w-[160px]"
                        >
                            <option value="">None</option>
                            {countries.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {selectedCountries.length < 2 && (
                <p className="text-sm text-muted-foreground">Please select at least 2 countries to compare.</p>
            )}

            {comparison && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Shared Holidays */}
                    <div className="rounded-lg bg-card border border-border p-4 shadow-sm">
                        <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                            <span className="text-green-600">✓</span>
                            Shared Holidays ({comparison.shared.length})
                        </h4>
                        <p className="text-xs text-muted-foreground mb-2">Present in all {selectedCountries.length} selected countries</p>
                        {comparison.shared.length === 0 ? (
                            <p className="text-sm text-muted-foreground italic">No shared holidays found.</p>
                        ) : (
                            <div className="max-h-[300px] overflow-auto">
                                {comparison.shared.map((h) => (
                                    <div key={h} className="py-1 text-sm border-b border-border last:border-0">{h}</div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Unique per country */}
                    <div className="flex flex-col gap-3">
                        {selectedCountries.map((country) => (
                            <div key={country} className="rounded-lg bg-card border border-border p-4 shadow-sm">
                                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                                    <span className="text-blue-600">★</span>
                                    Unique to {country} ({comparison.unique[country].length})
                                </h4>
                                <p className="text-xs text-muted-foreground mb-1">
                                    Total: {comparison.holidaysByCountry[country].size} distinct holidays
                                </p>
                                {comparison.unique[country].length === 0 ? (
                                    <p className="text-sm text-muted-foreground italic">All holidays are shared.</p>
                                ) : (
                                    <div className="max-h-[200px] overflow-auto">
                                        {comparison.unique[country].sort().map((h) => (
                                            <div key={h} className="py-0.5 text-sm">{h}</div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
