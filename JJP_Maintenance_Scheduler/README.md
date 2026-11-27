# JJP Work Scheduler Web

Offline-friendly browser app for the JJP maintenance schedule.

## Run
Open `index.html` in a browser, or serve this folder with a local static server.

## Monthly PDF
`Download PDF` exports the entire selected month to exactly one A4 landscape page. The PDF generator automatically adjusts weekly-table heights and text sizes for months that span four, five, or six calendar weeks. It keeps each weekly table complete and includes the schedule only.

## Weekly PDF
When Weekly view is selected, `Download PDF` exports only the selected Monday-Sunday week to one A4 landscape page.

## CSV
`Download CSV` exports schedule records for the selected month.

Employee names, recurring days off, and individual shift entries are saved in this browser's local storage.
