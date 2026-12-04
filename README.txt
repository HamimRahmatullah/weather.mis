COUNTRY EXPLORER - REST COUNTRIES + OPEN-METEO PROJECT
=======================================================

FILES
-----
index.html  - Website structure (navbar, hero search, results, footer)
style.css   - Navy, teal and sun-yellow website design
script.js   - Country search, More Details button and weather

HOW TO RUN
----------
1. Put all files in one folder.
2. Open the folder in Visual Studio Code.
3. Open index.html with Live Server.
4. Six featured countries load automatically.
5. Search for any country using the search box.
6. Click "More Details" on a card to see the weather in its capital city.

APIS (both free, no API key needed)
-----------------------------------
Country data - REST Countries
https://restcountries.com/v3.1/name/japan

Weather data - Open-Meteo
https://api.open-meteo.com/v1/forecast?latitude=35.68&longitude=139.69&current=temperature_2m

The capital's coordinates come from the REST Countries "capitalInfo" field and
are used to request the current weather from Open-Meteo.

An internet connection is required to load country data, flags and weather.
