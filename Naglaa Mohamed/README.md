# Green Corner - Plant Shop

Run: docker compose up --build
Then open: http://localhost:3000

Note: copy .env.example to .env before running.
My CPU has no AVX support, so docker-compose.yml uses mongo:4.4.
If your CPU supports AVX you can change it to mongo:7.