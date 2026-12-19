# Almunji Web Server API

A comprehensive REST API for Almunji Web application with JWT authentication, role-based access control, and comprehensive CRUD operations.

## Table of Contents

- [Features](#features)
- [API Documentation](#api-documentation)
- [Authentication](#authentication)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)

## Features

- JWT-based authentication with access and refresh tokens
- Role-based access control (SUPERADMIN, ADMIN, MODERATOR, USER)
- Comprehensive API documentation via Swagger UI
- Monthly log rotation with only warn/error level logging
- Memory-based file uploads (no disk storage)
- Pagination and filtering for all list endpoints
- Soft delete support for data integrity
- Dashboard statistics for ADMIN/MODERATOR roles

## API Documentation

Once the server is running, visit:

- **Swagger UI**: `http://localhost:5000/api-docs`

## Authentication

### Login

```http
POST /api/v1/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "USER"
  }
}
```

### Refresh Token

```http
POST /api/v1/auth/refresh-token
```

**Request Body:**
```json
{
  "refreshToken": "your-refresh-token"
}
```

### Using Bearer Token

Add the access token to the Authorization header:

```
Authorization: Bearer your-access-token
```

## Installation

### Prerequisites

- Node.js >= 20.x
- MySQL/TiDB database
- npm or yarn

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd Almunji-Web-Server

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
# Run database migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Environment (development/production) | Yes |
| `PORT` | Server port (default: 5000) | Yes |
| `DATABASE_URL` | MySQL/TiDB connection string | Yes |
| `ACCESS_TOKEN_SECRET` | JWT access token secret | Yes |
| `ACCESS_TOKEN_EXPIRES_IN` | Access token expiry (default: 7d) | Yes |
| `REFRESH_TOKEN_SECRET` | JWT refresh token secret | Yes |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiry (default: 30d) | Yes |
| `SUPER_ADMIN_EMAIL` | Super admin email | Yes |
| `SUPER_ADMIN_USERNAME` | Super admin username | Yes |
| `SUPER_ADMIN_PASSWORD` | Super admin password | Yes |
| `ADMIN_USERNAME` | Default admin username | Yes |
| `ADMIN_EMAIL` | Default admin email | Yes |
| `ADMIN_PASSWORD` | Default admin password | Yes |
| `PROD_API_URL` | Production API URL for Swagger | Yes |

## API Endpoints

### Auth Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| POST | `/api/v1/auth/register` | Register new user | No | - |
| POST | `/api/v1/auth/login` | Login user | No | - |
| POST | `/api/v1/auth/refresh-token` | Refresh token | No | - |
| POST | `/api/v1/auth/change-password` | Change password | Yes | ADMIN, MODERATOR, USER |

### User Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| GET | `/api/v1/user/` | Get current user | Yes | ADMIN, MODERATOR, USER |
| GET | `/api/v1/user/profile` | Get user profile | Yes | ADMIN, MODERATOR, USER |
| PUT | `/api/v1/user/profile` | Update profile | Yes | ADMIN, MODERATOR, USER |
| GET | `/api/v1/user/all` | Get all users | Yes | ADMIN |
| PUT | `/api/v1/user/status/:userId` | Update user status | Yes | ADMIN |

### Permission Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| GET | `/api/v1/permission/me` | Get my permissions | Yes | ADMIN, MODERATOR, USER |
| POST | `/api/v1/permission` | Create permission | Yes | SUPERADMIN |
| GET | `/api/v1/permission/all` | Get all permissions | Yes | ADMIN |
| POST | `/api/v1/permission/assign` | Assign permission | Yes | ADMIN |
| POST | `/api/v1/permission/bulk-assign` | Bulk assign permissions | Yes | ADMIN |
| GET | `/api/v1/permission/:userId` | Get user permissions | Yes | ADMIN |
| DELETE | `/api/v1/permission/remove` | Remove permission | Yes | ADMIN |
| DELETE | `/api/v1/permission/:permissionId` | Delete permission | Yes | ADMIN |

### Dashboard Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| GET | `/api/v1/dashboard/stats` | Get dashboard statistics | Yes | SUPERADMIN, ADMIN, MODERATOR |

### Surah Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| POST | `/api/v1/surah` | Create surah | Yes | SUPERADMIN, ADMIN, MODERATOR |
| GET | `/api/v1/surah/all` | Get all surahs | No | - |
| GET | `/api/v1/surah/admin/all` | Get all surahs (admin) | Yes | SUPERADMIN, ADMIN, MODERATOR |
| GET | `/api/v1/surah/:surahId` | Get surah by ID | No | - |
| PUT | `/api/v1/surah/:surahId` | Update surah | Yes | SUPERADMIN, ADMIN, MODERATOR |
| DELETE | `/api/v1/surah/admin/:surahId` | Delete surah | Yes | SUPERADMIN, ADMIN |

### Para Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| POST | `/api/v1/para` | Create para | Yes | SUPERADMIN, ADMIN, MODERATOR |
| GET | `/api/v1/para/all` | Get all paras | No | - |
| GET | `/api/v1/para/admin` | Get all paras (admin) | Yes | SUPERADMIN, ADMIN, MODERATOR |
| GET | `/api/v1/para/:paraId` | Get para by ID | No | - |
| PUT | `/api/v1/para/:paraId` | Update para | Yes | SUPERADMIN, ADMIN, MODERATOR |
| DELETE | `/api/v1/para/:paraId` | Delete para | Yes | SUPERADMIN, ADMIN, MODERATOR |

### Ayah Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| POST | `/api/v1/ayah` | Create ayah | Yes | SUPERADMIN, ADMIN, MODERATOR |
| GET | `/api/v1/ayah/all` | Get all ayahs | No | - |
| GET | `/api/v1/ayah/:ayahId` | Get ayah by ID | No | - |
| GET | `/api/v1/ayah/para/:paraId` | Get ayahs by para | No | - |
| GET | `/api/v1/ayah/surah/:surahId` | Get ayahs by surah | No | - |
| GET | `/api/v1/ayah` | Get ayahs with tafsir | No | - |
| PUT | `/api/v1/ayah/:ayahId` | Update ayah | Yes | SUPERADMIN, ADMIN, MODERATOR |
| DELETE | `/api/v1/ayah/:ayahId` | Delete ayah | Yes | SUPERADMIN, ADMIN, MODERATOR |
| DELETE | `/api/v1/ayah/admin/:ayahId` | Delete ayah (hard) | Yes | SUPERADMIN, ADMIN |

### Tafsir Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| POST | `/api/v1/tafsir` | Create tafsir | Yes | ADMIN, MODERATOR |
| GET | `/api/v1/tafsir/admin/all` | Get all tafsirs | Yes | ADMIN, MODERATOR |
| GET | `/api/v1/tafsir/ayah/:ayahId` | Get tafsir by ayah | No | - |
| GET | `/api/v1/tafsir/:tafsirId` | Get tafsir by ID | No | - |
| PUT | `/api/v1/tafsir/:tafsirId` | Update tafsir | Yes | ADMIN, MODERATOR |
| DELETE | `/api/v1/tafsir/:tafsirId` | Delete tafsir | Yes | ADMIN, MODERATOR |
| DELETE | `/api/v1/tafsir/admin/:tafsirId` | Delete tafsir (hard) | Yes | ADMIN |

### Dictionary Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| POST | `/api/v1/dictionary/word` | Create dictionary word | Yes | ADMIN, MODERATOR |
| GET | `/api/v1/dictionary/suggestion` | Get word suggestions | No | - |
| GET | `/api/v1/dictionary/admin/words` | Get all words | Yes | ADMIN, MODERATOR |
| GET | `/api/v1/dictionary/:wordId` | Get word by ID | No | - |
| PUT | `/api/v1/dictionary/:wordId` | Update word | Yes | ADMIN, MODERATOR |
| DELETE | `/api/v1/dictionary/:wordId` | Delete word | Yes | ADMIN, MODERATOR |
| DELETE | `/api/v1/dictionary/admin/:wordId` | Delete word (hard) | Yes | ADMIN |

### Upload Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| POST | `/api/v1/upload/dictionary` | Upload dictionary words | Yes | SUPERADMIN, ADMIN |
| POST | `/api/v1/upload/ayahs` | Upload ayahs | Yes | SUPERADMIN, ADMIN |
| POST | `/api/v1/upload/surah/ayahs` | Upload surah ayahs | Yes | SUPERADMIN, ADMIN |
| POST | `/api/v1/upload/ayahs-with-tafsir` | Upload ayahs with tafsir | Yes | SUPERADMIN, ADMIN |

### Logs Module

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| GET | `/api/v1/logs/files` | List log files | Yes | SUPERADMIN, ADMIN |
| GET | `/api/v1/logs/summary` | Get log analytics | Yes | SUPERADMIN, ADMIN |
| GET | `/api/v1/logs/file/:filename` | Get logs by file | Yes | SUPERADMIN, ADMIN |
| GET | `/api/v1/logs` | Get all logs | Yes | SUPERADMIN, ADMIN |

## Request Validation

All API requests use Zod validation schemas. Common validation rules:

- **Email**: Must be valid email format
- **Password**: Minimum 8 characters
- **Strings**: Trimmed, not empty
- **Numbers**: Valid integer values
- **File uploads**: Max 5MB, JSON/CSV format only

## Error Response Format

```json
{
  "success": false,
  "message": "Error message",
  "errorSources": []
}
```

## Role-Based Access Control

### SUPERADMIN
- Full access to all resources
- Can create ADMIN roles
- Can manage permissions

### ADMIN
- Full access to all resources except user management
- Can create MODERATOR roles
- Can manage permissions

### MODERATOR
- Access based on assigned permissions
- Can read/create/update resources they have permission for
- No user management access

### USER
- Read access to public resources (surahs, paras, ayahs, tafsirs, dictionaries)
- Can update own profile
- Can create bookmarks and duas

## File Uploads

All file uploads use memory storage (no disk writes) with Zod validation:

- **Max file size**: 5MB
- **Supported formats**: JSON only
- **Validation**: Zod schemas validate structure before processing
- **Cleanup**: Files are automatically deleted after processing

### Upload Validation Schemas

#### Dictionary Words Upload
```json
[
  {
    "persianWord": "string (required)",
    "transliteration": "string (optional)",
    "banglaMeaning": "string (required)",
    "englishMeaning": "string (optional)",
    "exampleFA": "string (optional)",
    "exampleEN": "string (optional)",
    "exampleBN": "string (optional)"
  }
]
```

#### Ayahs Upload (General)
```json
[
  {
    "surahId": "string (required)",
    "paraId": "string (required)",
    "number": "number (required)",
    "arabic": "string (required)",
    "transliteration": "string (optional)",
    "bangla": "string (optional)",
    "english": "string (optional)"
  }
]
```

#### Surah Ayahs Upload (From File)
```json
[
  {
    "surahId": "string (required)",
    "paraId": "string (required)",
    "number": "number (required)",
    "arabic": "string (required)",
    "transliteration": "string (optional)",
    "bangla": "string (optional)",
    "english": "string (optional)",
    "isDeleted": "boolean (optional)"
  }
]
```

#### Ayahs with Tafsir Upload
```json
[
  {
    "surahId": "string (required)",
    "paraId": "string (required)",
    "number": "number (required)",
    "arabic": "string (required)",
    "transliteration": "string (optional)",
    "bangla": "string (optional)",
    "english": "string (optional)",
    "tafsir": {
      "heading": "string (optional)",
      "summaryBn": "string (optional)",
      "summaryEn": "string (optional)",
      "detailBn": "string (optional)",
      "detailEn": "string (optional)",
      "scholar": "string (optional)",
      "reference": "string (optional)",
      "tags": ["string1", "string2"] (optional)
    }
  }
]
```

## Database

- **ORM**: Prisma
- **Database**: MySQL/TiDB
- **Migrations**: Managed via `prisma migrate` commands
- **Seeding**: Supported via `prisma db seed`

## Logging

- **Location**: `logs/` directory
- **Format**: Monthly rotation (`app-YYYY-MM.log`)
- **Levels**: WARN and ERROR only
- **Console**: All levels logged to console

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests (if available)
4. Submit a pull request

## License

ISC
