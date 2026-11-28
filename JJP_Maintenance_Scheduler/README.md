# JJP Maintenance Scheduler V2

A lightweight, browser-based employee scheduling tool. No account or shared database is required. Schedule data is saved locally in the current browser/device.

## V2 updates
- One **Add Employee** button in the top toolbar.
- New employees are added to the shared employee list and automatically appear in every weekly section of the selected month, including the weekly view.
- Employee names remain synchronized across all weeks because they are managed from one employee list.
- Each week keeps its own editable shift and day-off entries.
- Existing monthly/weekly views, recurring day-off settings, CSV, PDF, and print features are retained.

## Run locally
Open `index.html` in a modern browser, or deploy this folder as a static site on Vercel.

## Privacy note
Data is stored in browser localStorage on the device being used. Sharing the website URL does not share employee names or schedules with other users/devices. Export PDF/CSV or print to share a completed schedule. Clearing browser data may erase locally saved schedules.


## Version 2.4
- Keeps the existing calendar-driven monthly layout, including all week blocks needed to cover the selected month.
- Starts with three blank employee rows; adding or deleting an employee updates every displayed week because employee rows are generated from one shared employee list.
- Print and PDF exports include named employee rows only and omit week sections with no named employees.
- CSV export and the Employee Menu remain available.
