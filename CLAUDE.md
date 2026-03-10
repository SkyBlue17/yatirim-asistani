# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
Yatırım Asistanı Pro - Turkish investment assistant single-page web application (SPA). Fully client-side, no backend.

## Stack
- **HTML/CSS/JS** - Single `index.html` file
- **TailwindCSS** (CDN) - Styling
- **Chart.js** (CDN) - Charts and graphs
- **Font Awesome** (CDN) - Icons
- **serve** (npm) - Local dev server

## Dev Server
```bash
npx serve -l 3000 -s .
```
Or via `.claude/launch.json` configuration (name: `yatirim-asistani`, port 3000).

## Architecture
All code lives in `index.html`:
- **Portfolio Tracker**: Add BIST/NYSE/NASDAQ stocks and commodities. Tracks P&L. Data persisted in localStorage.
- **Technical Analysis**: Simulated price data with RSI, MACD, SMA(50/200) calculations. Generates AL/SAT/BEKLE signals.
- **Support/Resistance**: Pivot point calculations (S1-S3, R1-R3) with Fibonacci levels.
- **Retirement Planner**: Compound interest projections, dividend portfolio recommendations.

## Key Notes
- UI language: Turkish
- All stock data is **simulated** using seeded random walks (not live API data)
- Portfolio data stored in `localStorage` key: `portfolio`
- Demo data auto-loads on first visit
