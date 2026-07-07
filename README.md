# Pet Care System

A full-stack pet care management application with **JWT authentication**, appointment booking, and client/pet data management.

- **Backend:** Spring Boot 3 (Java 17), Spring Security + JWT, Spring Data JPA, PostgreSQL
- **Frontend:** Angular 18 (standalone components, signals, functional guards & interceptors)

## Features

- Email/password registration & login secured with stateless JWT.
- Role-based access: `CLIENT` (default) and `ADMIN`.
- Clients can manage their pets (create/edit/delete).
- Clients can book, cancel and delete appointments for their pets.
- Admins can view all clients & pets, and update any appointment status.
- Dashboard with key stats and upcoming appointments.

## Roles

| Role   | Capabilities                                                                 |
| ------ | --------------------------------------------------------------------------- |
| CLIENT | Manage own pets, book/cancel/delete own appointments                        |
| ADMIN  | View all clients & pets, view all appointments, change any appointment status |

A default admin is seeded on first run:

- **Email:** `admin@petcare.com`
- **Password:** `admin123`

Change these via `APP_ADMIN_EMAIL` / `APP_ADMIN_PASSWORD` (see below) or the `app.admin.*` properties.

---

## Prerequisites

- **Java 17+** (JDK) — required for the backend. Verify with `java -version`.
- **Maven 3.9+** — required to build/run the backend.
- **Node.js 18+** and **npm** — for the frontend.
- **PostgreSQL 13+** running locally (or accessible remotely).

> On macOS you can install the backend tools with Homebrew:
> ```bash
> brew install openjdk@17 maven postgresql@16
> ```

---

## 1. Database setup

Create the database (defaults expected by the app):

```bash
createdb petcare
# or via psql:
# CREATE DATABASE petcare;
```

Default connection (override with env vars):

| Setting  | Default                                   | Env var       |
| -------- | ----------------------------------------- | ------------- |
| URL      | `jdbc:postgresql://localhost:5432/petcare`| `DB_URL`      |
| Username | `postgres`                                | `DB_USERNAME` |
| Password | `postgres`                                | `DB_PASSWORD` |

---

## 2. Run the backend

```bash
cd backend
mvn spring-boot:run
```

The API starts at **http://localhost:8080**. Tables are auto-created via Hibernate (`ddl-auto: update`).

Optional environment overrides:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/petcare
export DB_USERNAME=postgres
export DB_PASSWORD=postgres
export APP_JWT_SECRET=<base64-encoded-256-bit-secret>   # for production
export APP_JWT_EXPIRATION_MS=86400000
export CORS_ALLOWED_ORIGINS=http://localhost:4200
```

Run tests:

```bash
mvn test
```

---

## 3. Run the frontend

```bash
cd frontend
npm install
npm start
```

The app is served at **http://localhost:4200** and proxies to the backend at `http://localhost:8080/api` (see `src/environments/environment.ts`).

---

## API overview

Base URL: `http://localhost:8080/api`

### Auth (public)
| Method | Path             | Body                                   |
| ------ | ---------------- | -------------------------------------- |
| POST   | `/auth/register` | `{ fullName, email, password, phone }` |
| POST   | `/auth/login`    | `{ email, password }`                  |

Both return `{ token, id, fullName, email, role }`. Send the token as `Authorization: Bearer <token>` on all other requests.

### Me
| Method | Path  | Description               |
| ------ | ----- | ------------------------- |
| GET    | `/me` | Current user profile+pets |

### Pets (authenticated)
| Method | Path         | Description         |
| ------ | ------------ | ------------------- |
| GET    | `/pets`      | List my pets        |
| POST   | `/pets`      | Create a pet        |
| PUT    | `/pets/{id}` | Update a pet        |
| DELETE | `/pets/{id}` | Delete a pet        |

### Appointments (authenticated)
| Method | Path                        | Description                                   |
| ------ | --------------------------- | --------------------------------------------- |
| GET    | `/appointments`             | List (own for clients, all for admins)        |
| POST   | `/appointments`             | Book `{ petId, appointmentTime, reason, notes }` |
| PATCH  | `/appointments/{id}/status` | Update status `{ status }` (clients: cancel only) |
| DELETE | `/appointments/{id}`        | Delete appointment                            |

### Clients (ADMIN only)
| Method | Path            | Description             |
| ------ | --------------- | ----------------------- |
| GET    | `/clients`      | List all clients + pets |
| GET    | `/clients/{id}` | Single client details   |

---

## Project structure

```
petcaresystem/
  backend/                 # Spring Boot API
    src/main/java/com/petcare/backend/
      config/              # Data seeder (admin)
      controller/          # REST controllers
      dto/                 # Request/response records
      exception/           # Global exception handling
      model/               # JPA entities & enums
      repository/          # Spring Data repositories
      security/            # JWT filter, service, security config
      service/             # Business logic
    src/main/resources/application.yml
  frontend/                # Angular app
    src/app/
      guards/              # authGuard, adminGuard
      interceptors/        # JWT interceptor
      pages/               # login, register, dashboard, pets, appointments, clients
      services/            # auth, pet, appointment, client
      models.ts
```

## Security notes

- Passwords are hashed with BCrypt.
- JWT is signed with an HMAC-SHA key; **override `APP_JWT_SECRET` in production** with your own base64-encoded 256-bit secret.
- CORS is restricted to `CORS_ALLOWED_ORIGINS` (default `http://localhost:4200`).
