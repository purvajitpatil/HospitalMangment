# Hospital Management System with AI

A comprehensive, intelligent, and secure platform for hospital management. This system automates hospital workflows and enhances quality of care with AI-powered modules, data security, and real-time analytics, supporting patients, doctors, administrators, and staff.

The platform centralizes patient information and operational data, integrating automation, transparency, and efficient communication across departments: reception, pharmacy, laboratory, and billing. The AI modules reduce manual errors, enable predictive analytics, and optimize hospital resource management while keeping patient data confidential and secure.

---

## 🏥 Key Features & Modules

1. **Patient Management Module:**
    - Registration, admission/discharge, and medical history tracking.
2. **Doctor & Staff Management:**
    - Intelligent dashboard for doctor schedules, staff allocation, and communication.
    - *Fig 1.1 – Staff Dashboard (insert image here)*
3. **AI-Based Diagnosis Support:**
    - Machine learning models to analyze patient symptoms and reports, providing suggested diagnoses.
    - *Fig 1.2 – AI Diagnosis Module (insert image here)*
4. **Pharmacy & Inventory Control:**
    - Automated medicine stock, expiry tracking, and real-time inventory alerts.
5. **Automated Reporting:**
    - AI-assisted performance and operational reports for better decision-making.
6. **Data Security:**
    - End-to-end patient data encryption and role-based access control.

---

## 🛠️ Technology Stack

- **Backend**: Spring Boot 3.1.5, Spring Security, Spring Data JPA
- **Frontend**: React 18, Bootstrap 5, Axios
- **Database**: MySQL 8.0
- **AI Service**: Python FastAPI, Hugging Face Transformers
- **Authentication**: JWT tokens

## 📋 Prerequisites

- Java 17 or higher
- Node.js 16 or higher
- MySQL 8.0
- Python 3.8+
- Maven 3.6+

## 🚀 Quick Start

### 1. Database Setup
```sql
CREATE DATABASE hms_db;
CREATE USER 'hms_user'@'localhost' IDENTIFIED BY 'hms_password';
GRANT ALL PRIVILEGES ON hms_db.* TO 'hms_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend (Spring Boot)
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
Backend runs at: http://localhost:8080

### 3. Frontend (React)
```bash
cd frontend
npm install
npm start
```
Frontend runs at: http://localhost:3000

### 4. AI Microservice (Python)
```bash
cd ai-microservice
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
AI Service runs at: http://localhost:8000

## 🔐 Default Login Credentials

**Admin**: admin@hospital.com / admin123
**Doctor**: doctor@hospital.com / doctor123
**Patient**: patient@hospital.com / patient123

## 📁 Project Structure

```
hospital-management-system/
├── backend/                 # Spring Boot application
├── frontend/                # React application
├── ai-microservice/         # Python FastAPI AI services
├── database/                # SQL scripts
```

## 📸 Screenshots

[Add screenshots of the application here]

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request