# Simple Task Manager

A small task manager built with HTML, CSS, JavaScript, Node.js, Express, and MongoDB.

## Run with Docker

1. Install and open Docker Desktop.
2. Open this project folder in a terminal.
3. Run:

   ```bash
   docker compose up --build
   ```

4. Open http://localhost:3000

## Features

- View tasks
- Add a task
- Change task status between Pending and Done
- Delete a task
- MongoDB stores the tasks
- Docker Compose starts the app and database

## API

- `GET /api/tasks` - get all tasks
- `POST /api/tasks` - add a task (title and description are required)
- `PATCH /api/tasks/:id` - update a task
- `DELETE /api/tasks/:id` - delete a task

Invalid IDs return 400. A valid ID that does not match a task returns 404.

## Screenshots

Save the required screenshots in the `pictures` folder:
1. Main page with tasks
2. After adding a task
3. After changing a task status
4. After deleting a task
5. MongoDB Compass showing the tasks collection
6. Terminal showing Docker containers running
