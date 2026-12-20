# Jayarama AI Trading Agent — Paper Trading v1

## What this is
A mobile-friendly installable PWA for practising simulated equity trades with a virtual ₹5,000 balance. It is not an AI signal generator and does not connect to Zerodha, fetch live quotes, or place orders. Prices must be entered manually from a source you independently verify.

## Safety
- No broker credentials or API keys are requested.
- No real money is transferred or traded.
- Existing Zerodha holdings cannot be accessed or sold.
- One open paper position at a time; no options, leverage or short selling.
- Data is stored in this browser's local storage. Clearing browser data can erase the ledger. Export/backup is not implemented in v1.
- Simulated P&L excludes brokerage, taxes, spread and slippage.

## Run locally
1. Extract the ZIP.
2. Open a terminal in this folder.
3. Run `python -m http.server 8000`.
4. Open `http://localhost:8000` in your browser.

## Install on Android
For Add to Home Screen, publish the files to a static HTTPS host (for example GitHub Pages or Cloudflare Pages), open the HTTPS URL in Chrome, then use Chrome menu → Add to Home screen / Install app. A service worker generally requires HTTPS (localhost is an exception).

## Next development steps
1. Add reliable market-data provider and quote timestamps.
2. Add screenshot upload/OCR with clear source labels and user confirmation.
3. Add backtesting and realistic charges/slippage.
4. Add secure backend, authentication, audit log and server-side risk checks.
5. Only after testing, investigate official Zerodha Kite Connect access and implement user-approved orders. Never put API secrets in browser code or chat.

This prototype is educational software, not investment advice or a promise of returns.
