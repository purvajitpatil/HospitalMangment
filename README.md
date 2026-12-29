# Hospital Management System

**Appointments, medical records and billing for patients, doctors and administrators**, with a small Python service that summarizes reports.

`Java 17` `Spring Boot 3` `Spring Security` `MySQL` `React 18` `Python` `FastAPI`

## Screenshots

![Admin dashboard with links to appointments, records and bills](screenshots/dashboard.png)

| Appointments | Medical records |
|---|---|
| ![Appointments](screenshots/appointments.png) | ![Medical records](screenshots/medical-records.png) |

**Bills**

![Bills](screenshots/bills.png)

Screens use the demo accounts and records from `database/seed_data.sql`.

## What it does

- **Login** with JWT and bcrypt, and three roles: admin, doctor, patient.
- **Appointments, medical records, bills and users:** create, read, update and delete through a REST API.
- **Report summaries** with a pretrained Hugging Face model (`facebook/bart-large-cnn`), or by picking key sentences if the model cannot be loaded.
- **Help chat** that answers common questions by keyword.
- **Appointment suggestions** ranked by urgency and date.

## How it works

```mermaid
flowchart LR
  U[React, :3000] -->|JWT| B[Spring Boot, :8080/api]
  U --> A[FastAPI, :8000]
  B --> D[(MySQL)]
  A --> H[BART summarizer]
```

## Run it

You need Java 17, Maven, Node.js 16 or later, Python 3.8 or later, and MySQL 8.

```sql
CREATE DATABASE hms_db;
CREATE USER 'hms_user'@'localhost' IDENTIFIED BY 'hms_password';
GRANT ALL PRIVILEGES ON hms_db.* TO 'hms_user'@'localhost';
```

```bash
cd backend && mvn spring-boot:run                      # http://localhost:8080/api

cd frontend && npm install && npm start                # http://localhost:3000

cd ai-microservice && pip install -r requirements.txt
uvicorn main:app --reload --port 8000                  # downloads the model on first start
```

Create an account on the registration page. The backend creates the tables. `database/seed_data.sql` adds optional sample data; for example `admin@hospital.com` with `admin123`, or `sarah.smith@hospital.com` with `doctor123`.

## Project structure

```
backend/          Spring Boot API: controllers, services, repositories, security
frontend/         React app
ai-microservice/  summaries, help chat, appointment suggestions
database/         schema and sample data
```

## Limits

- A student project, not for real patient data.
- The chat and the appointment suggestions follow fixed rules, and the suggestions use a built-in list of doctors, not the database.
- Role checks cover listing, creating and deleting users. Other endpoints only need a login.
- The database password and JWT secret in `application.properties` are for local use only.
- No automated tests yet.
