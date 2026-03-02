# Hospital Management System - Start Instructions

## 🚀 Quick Start for Windows

### Method 1: Using the Start Script (Recommended)

Simply run one of these files:

**Option 1: Batch file**
```powershell
.\start.bat
```

**Option 2: PowerShell script**
```powershell
.\start.ps1
```

This will start all three services automatically in separate windows:
- AI Microservice (Port 8000)
- Backend API (Port 8080)
- Frontend UI (Port 3000)

---

### Method 2: Manual Start (3 Separate Terminals)

#### Terminal 1: AI Microservice
```powershell
cd ai-microservice
python main.py
```

#### Terminal 2: Backend (IMPORTANT: Set JAVA_HOME first)
```powershell
# Set JAVA_HOME for this session
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot"

cd backend
mvn spring-boot:run
```

#### Terminal 3: Frontend
```powershell
cd frontend
npm install
npm start
```

**Note**: The `npm install` command is important as it installs all required dependencies including `react-router-bootstrap`.

---

## 🔧 Java Configuration

If you get "JAVA_HOME is not defined correctly" error:

1. Find your Java installation:
   ```powershell
   where.exe java
   ```

2. Set JAVA_HOME in PowerShell:
   ```powershell
   $env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot"
   ```

3. To make it permanent, add to your environment variables or create a `.env` file

---

## 🌐 Access URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **AI Service**: http://localhost:8000

---

## 🔐 Default Credentials

- **Admin**: admin@hospital.com / admin123
- **Doctor**: doctor@hospital.com / doctor123
- **Patient**: patient@hospital.com / patient123

---

## ⚠️ Troubleshooting

### Java Backend Issues
- Make sure JAVA_HOME is set correctly
- Check Maven is installed: `mvn -version`
- Ensure MySQL database is running

### AI Service Issues
- Make sure Python dependencies are installed: `pip install -r requirements.txt`
- Check if port 8000 is available

### Frontend Issues
- Make sure Node.js is installed: `node -v`
- Run `npm install` first if dependencies are missing
- If you see "Can't resolve 'react-router-bootstrap'" error, run: `npm install react-router-bootstrap`

---

## 📋 Prerequisites

- ✅ Java 17+ (JDK 17 recommended)
- ✅ Maven 3.6+
- ✅ Node.js 16+
- ✅ Python 3.8+
- ✅ MySQL 8.0


