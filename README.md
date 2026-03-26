# Real-Time Chat Application

This is a full-stack real-time chat application built using the MERN stack (MongoDB, Express, React, Node.js) and Socket.IO.

## Features
- **Real-time duplex messaging** using WebSockets.
- **Distinct chat channels** (`#general`, `#engineering`, `#random`).
- **Persistent storage** so messages stay even after a page reload (via MongoDB).
- **Real-time presence tracking** indicating who is online in real-time.
- **Typing indicators** to show when a user is actively writing a message.
- **Modern dark mode UI** with fluid hover effects and responsive scrolling.

## Architecture
- **Frontend**: React.js with Vite, React Context API, and Lucide React Icons.
- **Backend**: Node.js, Express, and Socket.IO.
- **Database**: MongoDB (with Mongoose modeling).

## Setup Instructions

### 1. Database & Backend Setup
1. Open a terminal and navigate to the `backend` folder: 
   ```bash
   cd backend
   ```
2. Install dependencies: 
   ```bash
   npm install
   ```
3. Your database connection string is placed in a `.env` file inside the `backend` directory. Make sure you replace `<db_password>` with your actual password.
   ```env
   MONGO_URI="mongodb+srv://username:password@cluster.mongodb.net/chat_app_db?appName=to-do"
   PORT=5000
   ```
4. Start the backend development server using nodemon:
   ```bash
   npx nodemon server.js
   ```

### 2. Frontend Setup
1. Open a **new** terminal window and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies (ensure Vite doesn't skip them):
   ```bash
   npm install
   npm install lucide-react socket.io-client react-router-dom clsx
   ```
3. Start the frontend React server:
   ```bash
   npm run dev
   ```

### 3. Usage & Testing
1. Make sure both terminals (backend and frontend) are running.
2. Open your browser and navigate to `http://localhost:5173`.
3. Pick a username and join a room! Open another browser window (or an "Incognito" window) with a different username to test the real-time interaction.
