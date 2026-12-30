# Skill Exchanger – Updated Frontend

## Included updates
- Added notification API integration for list, unread count, mark read, mark all read, and delete.
- Added a Notifications page and unread count badge in the application header.
- Added live notification refresh through the backend Socket.IO `new_notification` event.
- Replaced Chat's 7-second polling loop with the backend Socket.IO conversation flow (`join_conversation`, `send_message`, `new_message`).
- Kept REST APIs for loading message history and read status.
- Added responsive notification styles.

## Run locally
1. Install Node.js 24.12+ (the supplied Firebase dependency versions declare this minimum).
2. Copy `.env.example` to `.env` and fill in your Firebase web app values.
3. Set `VITE_API_URL` to your backend URL (default: `http://localhost:5001`).
4. Run:

   ```bash
   npm install
   npm run dev
   ```

## Backend requirements
- Backend must be running and reachable at `VITE_API_URL`.
- Backend `CLIENT_URL` must match the frontend origin.
- Socket.IO authentication expects the access token in `socket.handshake.auth.token`, as implemented in this frontend.
- Real-time chat is available for accepted exchange requests, matching the backend authorization rules.

## Notes
- Discover Skills retains the mutual skill validation because the backend rejects requests unless both selected skills exist in the sender's and receiver's corresponding skill lists.
- Do not put backend `.env` values, JWT secrets, MongoDB credentials, Cloudinary secrets, or Firebase Admin service-account JSON in the frontend.
