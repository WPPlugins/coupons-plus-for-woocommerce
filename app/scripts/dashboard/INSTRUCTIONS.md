# Dashboard Maintenance Instructions

- The `.js` and `.jsx` dashboard files are legacy and kept only for backwards compatibility; do not modify them.
- All new dashboard work and maintenance must be done only in `.ts` and `.tsx` files.
- Data exposed through the global `CouponsPlus` object is exported from `app/data/export/DashboardData.php` (PHP code located above this scripts directory).
- Prefer a well-supported third-party library over writing custom implementations when a suitable package exists.
- When installing npm packages in this dashboard project, use `--legacy-peer-deps` (for example: `npm install <package> --legacy-peer-deps`).
- Do not run build and tests, thats just wasted time. 
- DO not use the headlessui library as that is buggy and im in the process of pahsing it out.
