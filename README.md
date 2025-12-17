# 📊 API Popculture Dashboard

Real-time dashboard displaying data from multiple public APIs within convenient and consistent UI.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## 🚀 Live Demo
[🔗 View Live Demo ](https://popculture-dashboard.vercel.app/)

## ✨ Features
- Top music tracks - filter by Genre from Last.fm
- Latest news - category-based news with hot topics detection
- Popular movies - filter by type
- Dark / light mode
- Real-time updates - auto refresh every 5 mins
- Fully responsive - optimized for all device sizes

## 🛠️ Tech Stack
- React 18 
- TypeScript
- Vite
- REST APIs (News API, The Movie Database, LastFM)
- Vercel + Github actions CI/CD (deployment)

## 📦 Installation
```bash
# Clone repository
git clone https://github.com/chomontbartosz/popculture-dashboard.git
cd popculture-dashboard

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your API keys to .env.local

# Start development server
npm run dev

