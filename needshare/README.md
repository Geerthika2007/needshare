# NeedShare – Borrow Anything, Share Everything

NeedShare is an AI-powered peer-to-peer borrowing and lending platform where people can share, lend, borrow, or rent everyday items from nearby neighbors—either **FREE** or **PAID** per day.

> **"Don't Buy Everything. Borrow What You Need."**  
> Share more, spend less, and build a smarter community.

---

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js, REST API
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** JWT, bcryptjs, Role-Based Access Control (`borrower`, `owner`, `admin`)
- **Planned Integrations (Stages 2–6):** Cloudinary, Google Gemini API, Leaflet + OpenStreetMap, Socket.IO, Razorpay (Test Mode)

---

## Project Structure

```text
needshare/
  client/
    src/
      components/
      pages/
      layouts/
      services/
      hooks/
      context/
      assets/
      App.jsx
      main.jsx
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    sockets/
    utils/
    server.js
  README.md
  .gitignore
```

---

## Stage 1: Setup & Authentication

### Prerequisites

1. **Node.js (v18+ LTS)** and **npm**
2. **MongoDB Atlas** account (free M0 cluster)

### 1. Obtain MongoDB Atlas Connection String (`MONGO_URI`)

1. Sign in at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free **M0** cluster.
3. Under **Database Access**, create a database user with a strong password.
4. Under **Network Access**, allow your IP address (or `0.0.0.0/0` during local development).
5. Click **Connect -> Drivers -> Node.js** and copy the connection string.
6. Replace `<password>` and add `/needshare` before the query parameters, e.g.:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/needshare?retryWrites=true&w=majority
   ```

### 2. Configure Environment Variables

Copy the example env files:

```powershell
Copy-Item needshare/server/.env.example needshare/server/.env
Copy-Item needshare/client/.env.example needshare/client/.env
```

Update `needshare/server/.env` with your `MONGO_URI` and a strong `JWT_SECRET`.

### 3. Install Dependencies

```powershell
cd needshare/server
npm install

cd ../client
npm install
```

### 4. Run Backend & Frontend

In terminal 1 (Backend):
```powershell
cd needshare/server
npm run dev
```

In terminal 2 (Frontend):
```powershell
cd needshare/client
npm run dev
```

- Backend API: `http://localhost:5000`
- Frontend App: `http://localhost:5173`
