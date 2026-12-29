# TableTap · Beary’s Cafe

Customers scan a table QR, order, track, call a waiter, pay and review. No app to install.

## Run
    STAFF_PIN=4821 node server.js      (Windows PowerShell:  $env:STAFF_PIN=4821; node server.js)

Needs Node 18 or newer. No packages to install. Without STAFF_PIN the PIN is 1234.

## Pages
| Address | Page |
|---|---|
| `/#table-5` | Customer |
| `/kitchen` | Kitchen display (PIN) |
| `/dashboard` | Dashboard (PIN). `/admin` also works |

## Files
    server.js                 web server and routes
    server/                   config, data, rules (actions/), CSV, views
    public/customer/          customer.html  customer.css  customer.js
    public/kitchen/           kitchen.html   kitchen.css   kitchen.js
    public/dashboard/         dashboard.html dashboard.css dashboard.js core.js
    public/dashboard/sections/  one file per dashboard tab
    public/shared/            theme.css (colours, buttons), shared.js, honeycomb.js
    public/images/menu/       put menu photos here (e.g. latte.jpg)
    data/state.json           your orders, menu and settings. Back it up.

## Go live
Host on any Node host (Render, Railway, Fly.io, a VPS). Set `STAFF_PIN` and `DATA_DIR`
(a persistent disk, or orders are lost on restart).
Then open Dashboard > QR codes, check the website address, and print.
Paying: guests pick UPI, Cash or Counter; staff confirm on Dashboard > Overview. There is no payment gateway.
QR pictures in the dashboard are drawn by a small library loaded from cdnjs, so that tab needs internet.
