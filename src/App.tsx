//-----------------------------------------------------------------------
// <copyright company="Microsoft Corporation">
//        Copyright (c) Microsoft Corporation.  All rights reserved.
//        Licensed under the MIT license. See LICENSE file in the project root for full license information.
// </copyright>
//-----------------------------------------------------------------------

import { HolidaysTable } from "./components/HolidaysTable";
import { DataAgentChat } from "./components/DataAgentChat";

function App() {
    return (
        <div className="min-h-screen bg-background p-6">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-foreground">Public Holidays Explorer</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Browse, filter, and export public holiday data. Use the Data Agent to ask questions about the data.
                </p>
            </header>
            <main>
                <HolidaysTable />
            </main>
            <DataAgentChat />
        </div>
    );
}

export default App;
