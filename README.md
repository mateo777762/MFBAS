# MFBAS
school project
=======
# MFBAS — Multi-Factor Biometric Authentication System

![MFBAS Logo](https://via.placeholder.com/150x50/224C98/FFFFFF?text=MFBAS)

**SEC2201 Biometrics I | Group 10 | Option C**

A production-ready biometric authentication system using FaceNet, AES-256-GCM encryption, and bcrypt PIN hashing.

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- pip (Python package manager)
- npm (Node.js package manager)

### Backend Setup (Django API)

1. **Navigate to the backend directory:**
```bash
# Open PowerShell or terminal
cd c:\Users\mathe\OneDrive\Desktop\mfbas\mfbas
```

2. **Install Python dependencies:**
```bash
pip install django djangorestframework bcrypt cryptography pillow numpy python-dotenv django-cors-headers
```

3. **Run the Django development server:**
```bash
python manage.py runserver
```

✅ Backend will be available at `http://127.0.0.1:8000/api/biometric/`

### Frontend Setup (React/Vite)

1. **Navigate to the frontend directory:**
```bash
# In a new terminal window/tab
cd c:\Users\mathe\OneDrive\Desktop\mfbas\frontend
```

2. **Install Node.js dependencies:**
```bash
npm install
```

3. **Start the React development server:**
```bash
npm run dev
```

✅ Frontend will be available at `http://localhost:5173/`

## 🔧 Configuration

### Environment Variables

Both backend and frontend require configuration:

**Backend (.env in mfbas/mfbas_project/):**
```env
DJANGO_SECRET_KEY=your-secret-key-here
MFBAS_AES_KEY=your-32-byte-aes-key-here
```

**Frontend (.env in mfbas/frontend/):**
```env
VITE_API_URL=http://localhost:8000/api/biometric
```

### Django Settings
The backend is configured with:
- CORS enabled for development (`CORS_ALLOW_ALL_ORIGINS = True`)
- SQLite database
- Face similarity threshold: 0.82
- Lockout policy: 3 attempts → 30s/5min/30min

## 📋 Project Structure

```
mfbas/
├── mfbas/                # Django backend
│   ├── biometric/        # Biometric models, views, serializers
│   ├── mfbas_project/    # Django settings and URLs
│   ├── scripts/          # CLI demo script
│   ├── static/           # Static files (if used)
│   └── templates/        # HTML templates (if used)
├── frontend/             # React frontend
│   ├── public/           # Static assets
│   ├── src/              # React source code
│   │   ├── api/          # API service layer
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route-based pages
│   │   └── types/        # TypeScript interfaces
│   └── vite.config.ts    # Vite configuration
└── README.md           # This file
```

## 🌐 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/biometric/enroll/` | POST | Enroll new user with face images + PIN |
| `/api/biometric/authenticate/` | POST | Authenticate user with face + PIN |
| `/api/biometric/status/{username}/` | GET | Get user enrollment status and audit logs |

## 🛡️ Security Features

- **Face Template Storage**: AES-256-GCM encrypted embeddings
- **PIN Storage**: bcrypt hash with cost factor 12
- **Brute-force Defence**: 3-attempt lockout with escalating duration
- **Replay Protection**: One-time JWT session tokens
- **Liveness Detection**: Challenge-response (blink/head-turn)
- **Compliance**: Zambia DPA 2021, BoZ KYC Tier 2

## 📊 Performance Metrics

| Metric | Value |
|--------|-------|
| Face FAR | 2.1% |
| Face FRR | 4.3% |
| Face Accuracy | 96.8% |
| Combined MFA FAR | 0.021% |
| Combined MFA FRR | 4.8% |
| Combined Accuracy | 97.4% |
| Inference latency | ~160 ms |

## 📚 Documentation

- [MFBAS Developer Guide.docx](./MFBAS%20Developer%20Guide.docx)
- [MFBAS Technical Guide.docx](./MFBAS%20Technical%20Guide.docx)

## created with love by Mathews Mulemba

For technical support, contact AfriCore Intelligence Limited.

---
*AfriCore Intelligence Limited — FinCore Vertical*
*Zambia DPA 2021 compliant | Designed for offline-first Android deployment*
