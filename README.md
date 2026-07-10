Project: API Rate Limiter

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Redis
- Mongoose
- Docker (Coming Soon)

## Features:
- API Key Authentication
- Fixed Window Rate Limiting
- Sliding Window Rate Limiting
- Redis Analytics
- MongoDB Analytics
- Admin Middleware
- Cron Job for Persisting Analytics
- Top Endpoints
- User Analytics

## Folder Structure:
```
src/
 ├── controllers/
 ├── middleware/
 ├── models/
 ├── routes/
 ├── utils/
 ├── cron/
 |──Test/
 |──redis/
 |──postman
 |──helper
 ├── config/
 └── app.js
```
 ## Environment Variables

```env
PORT=

MONGO_URI=

REDIS_URL=

ACCESS_TOKEN_SECRET=

ACCESS_TOKEN_EXPIRY=

REFRESH_TOKEN_SECRET=

REFRESH_TOKEN_EXPIRY=

ADMIN_EMAIL=
```
