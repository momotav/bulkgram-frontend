# BulkGram - React + Privy

## Setup

### 1. Install Dependencies

```bash
cd bulkgram-react
npm install
```

### 2. Copy Assets

Copy your existing assets folder to `public/assets/`:
- `logo.png` - Your BulkGram logo
- `logo2.png` - Favicon
- `star.png` - Vote star icon

### 3. Configure Privy

In `src/main.jsx`, your Privy App ID is already set:
```javascript
const PRIVY_APP_ID = 'cmlplos1r00eb0cjlit08scox'
```

Make sure in **Privy Dashboard**:
1. Go to **Login Methods** → Enable:
   - ✅ Email
   - ✅ Wallet (Solana: Phantom, Backpack, Solflare)
   
2. Go to **Embedded Wallets** → Set to "Off" (we use external wallets)

3. Go to **Appearance** → Upload your logo

4. Go to **App Settings** → Add allowed origins:
   - `https://bulkgram.com`
   - `http://localhost:5173` (for development)

### 4. Development

```bash
npm run dev
```

Opens at `http://localhost:5173`

### 5. Production Build

```bash
npm run build
```

This creates a `dist/` folder you can deploy to Vercel.

## Deploy to Vercel

### Option A: Connect Git Repository

1. Push this folder to GitHub
2. Go to Vercel → Import Project
3. Select the repository
4. Vercel auto-detects Vite, click Deploy

### Option B: Vercel CLI

```bash
npm install -g vercel
cd bulkgram-react
vercel
```

## Backend (Railway)

Make sure your `main.py` has the `/auth/privy` endpoint.

Add environment variable to Railway:
```
PRIVY_APP_ID=cmlplos1r00eb0cjlit08scox
```

## File Structure

```
bulkgram-react/
├── public/
│   └── assets/
│       ├── logo.png
│       ├── logo2.png
│       └── star.png
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── PostCard.jsx
│   │   ├── PostGrid.jsx
│   │   ├── ProfilePanel.jsx
│   │   ├── RatingModal.jsx
│   │   ├── ShareModal.jsx
│   │   └── Toast.jsx
│   ├── styles/
│   │   └── global.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## How Privy Auth Works

1. User clicks "Login" button
2. Privy modal opens (with your logo, wallet options, email)
3. User connects wallet or enters email
4. Privy returns user object to your app
5. App sends user data to `/auth/privy` endpoint
6. Backend creates session → returns token
7. User is logged in!

## Customizing Privy Appearance

In `src/main.jsx`, you can customize:

```javascript
appearance: {
  theme: 'dark',           // 'dark' or 'light'
  accentColor: '#FFFEF0',  // Your brand color
  logo: '/assets/logo.png', // Your logo
  showWalletLoginFirst: true, // Show wallets before email
}
```
