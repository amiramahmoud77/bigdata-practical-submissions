# Zad Market — Product List

Small shop product-list website built for the Big Data practical exam.
Every product field shown in the page is loaded from MongoDB through the
Express server — no product data is hard-coded in the front-end.

## Idea and fields

A tiny shop inventory. Each product has four fields:

| Field    | Type   | Required | Rule                          |
|----------|--------|----------|-------------------------------|
| name     | string | yes      | non-empty, max 100 characters |
| price    | number | yes      | greater than 0                |
| category | string | yes      | non-empty, max 50 characters  |
| stock    | number | yes      | whole number, 0 or more       |

## Tech stack

- **Front-end:** plain HTML, CSS and JavaScript in `public/`
  (mobile-first, usable at 390px wide and on desktop).
- **Back-end:** Node.js + Express (`server.js`, `routes/products.js`).
- **Database:** MongoDB via Mongoose (`models/Product.js`).
- **Docker:** `Dockerfile` (node:20-alpine, `npm ci`, non-root user) and
  `docker-compose.yml` (web + mongo + named volume `mongo-data`,
  healthcheck, `depends_on: condition: service_healthy`).

## Run with Docker (recommended)

```bash
cp .env.example .env
docker compose up --build
```

Then open <http://localhost:3000>. On the first start (empty database) the
server inserts the first data from `data/seedProducts.js` automatically;
later restarts reuse the `mongo-data` volume and never duplicate it.

To reset the sample data, stop the stack and delete the volume, then start
again: `docker compose down -v && docker compose up --build`.

MongoDB is also published on `127.0.0.1:27017` if you want to inspect it
with MongoDB Compass (database `shopdb`, collection `products`).

## Run locally without Docker

You need Node.js 20+ and a reachable MongoDB (local `mongod`, or only the
mongo container from Compose: `docker compose up -d mongo`).

```bash
cp .env.example .env   # MONGO_URI=mongodb://127.0.0.1:27017/shopdb
npm install
npm run seed           # optional: load the first data explicitly
npm start
```

## API

| Request | Success | Errors |
|---------|---------|--------|
| `GET /api/products` | 200 — array of products | |
| `GET /api/products/:id` | 200 — one product | 400 malformed id, 404 not found |
| `POST /api/products` | 201 — created product | 400 empty/invalid required field |
| `PATCH /api/products/:id` | 200 — updated product | 400 malformed id or invalid field, 404 not found |
| `DELETE /api/products/:id` | 200 — deleted product | 400 malformed id, 404 not found |
| `GET /health` | 200 `{status:"ok",db:"connected"}` | 503 if MongoDB is down |

Example:

```bash
curl -X POST http://localhost:3000/api/products \
  -H 'Content-Type: application/json' \
  -d '{"name":"Water Bottle","price":9.99,"category":"Sports","stock":40}'
```

## Project structure

```
.
├── Dockerfile
├── docker-compose.yml
├── .env.example        (copy to .env — .env is never committed)
├── .dockerignore
├── .gitignore          (node_modules/ and .env)
├── package.json
├── server.js           (Express app, MongoDB connection, auto-seed if empty)
├── models/Product.js
├── routes/products.js  (GET/POST/PATCH/DELETE, validation, ObjectId checks)
├── data/seedProducts.js
├── scripts/seed.js     (npm run seed)
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js          (fetch-based CRUD, inline edit, delete confirmation)
└── pictures/           (screenshots 01–06)
```

## Notes

- The server never crashes on a bad or missing id: a malformed id is 400
  and a well-formed but unknown id is 404, always with a JSON message.
- Deleting asks for confirmation in the page before sending DELETE.
