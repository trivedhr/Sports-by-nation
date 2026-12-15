# Sports by Nation

A small, dependency-free web app listing the most played and followed sports in
196 countries, with a short reason for each: colonial history, climate and
terrain, cost of equipment, landmark victories and local tradition.

## Features

- Card for every country with its top sport (highlighted) and other major sports
- Search by country or sport, filter by region or by number-one sport
- Summary chart of how many countries share each number-one sport (click a bar to filter)
- Light and dark mode

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Sport folders

Every sport has its own folder under [`sports/`](sports/) (62 in total), for example
[`sports/cricket/`](sports/cricket/). Each folder holds:

- `index.html`: a page listing the countries where the sport is number one and where it is also major
- `README.md`: the same list as a table, readable directly on GitHub

[`sports/README.md`](sports/README.md) indexes them all. Sport names on the main page link to these pages.
The folders are generated from `data.js`; after editing the data, run:

```bash
node scripts/build-sports.js
```

## Data

All data lives in [`data.js`](data.js). Each entry has an ISO code, name,
region, a list of sports (first is the most popular) and a reason.

Popularity is approximate and mixes participation with following. Where the two
differ (for example Canada, Finland, the US and Australia), the reason says so.

## Common reasons behind a nation's top sport

| Reason | Examples |
| --- | --- |
| British colonial influence | Cricket in India, Pakistan, Sri Lanka, the Caribbean; rugby in Fiji, New Zealand |
| US influence | Baseball in Cuba, Dominican Republic, Nicaragua, Venezuela; basketball in the Philippines |
| Japanese influence | Baseball in Taiwan, Palau |
| Climate and terrain | Ice hockey in Canada and Finland; skiing in Norway and Austria; distance running at altitude in Kenya and Ethiopia |
| Low cost | Football almost everywhere, needing only a ball and open ground |
| Tradition and identity | Gaelic games in Ireland, archery in Bhutan, wrestling in Mongolia and Senegal |

## Contributing

Spotted something off? Edit `data.js` and open a pull request.
