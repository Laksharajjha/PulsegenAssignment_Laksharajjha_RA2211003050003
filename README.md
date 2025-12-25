# PulseGen Video Assignment

A full-stack video streaming application with sensitivity analysis, real-time updates, and multi-tenant architecture.

## Features

- **User Authentication**: JWT-based auth with RBAC (Admin, Editor, Viewer).
- **Video Upload**: Secure upload handling with Multer.
- **Sensitivity Analysis**: Simulated content analysis pipeline (Metadata -> Frame Content -> Audio -> Report).
- **Real-Time Updates**: Live processing progress via Socket.io.
- **Video Streaming**: Efficient HTTP Range Requests for smooth playback.
- **Responsive UI**: Built with React and Vite.

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, Socket.io
- **Frontend**: React, Vite, Axios, React-Router-Dom
- **Media**: HTML5 Video, Multer

## Setup Instructions

1.  **Clone the repository**:
    ```bash
    git clone <repo-url>
    cd PulsegenAssignment
    ```

2.  **Install Dependencies**:
    ```bash
    npm run install:all
    ```

3.  **Environment Variables**:
    Create `.env` in `server/` directory:
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/pulsegen_video_app
    JWT_SECRET=your_secret_key
    ```

4.  **Run Application**:
    ```bash
    npm run dev
    ```
    - Server: `http://localhost:5000`
    - Client: `http://localhost:5173`

## Usage

1.  **Register**: Create a new account.
2.  **Upload**: Navigate to Upload page and select an MP4 file.
3.  **Process**: Watch the progress bar as the video undergoes "analysis".
4.  **Watch**: Click "Watch Video" once status is Safe. Flagged videos cannot be watched by non-admins (logic can be adjusted).

## API Endpoints

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/videos/upload` - Upload video (Multipart)
- `GET /api/videos` - Get user's videos
- `GET /api/videos/stream/:id` - Stream video content
