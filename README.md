# Skillora

Skillora is a peer skill exchange platform. Members can publish skills they can teach, discover other members, request direct swaps or credit-based sessions, and use AI-assisted matching to find relevant peers.

## Links

- **Live site:** [skillora-client.vercel.app](https://skillora-client.vercel.app/)
- **Backend repository:** [actuallyayon/skillora-server](https://github.com/actuallyayon/skillora-server)

## Landing page

[![Skillora landing page showing the skill exchange hero and search](docs/landing-page.png)](https://skillora-client.vercel.app/)

## Features

- Publish and browse skill listings.
- Arrange live sessions or asynchronous reviews.
- Exchange skills directly or use credits earned through teaching.
- Discover relevant listings with AI-assisted matching.
- Manage exchanges, messages, sessions, and credits in a member workspace.

## Run locally

This repository contains the React and Vite frontend. The API lives in the [backend repository](https://github.com/actuallyayon/skillora-server).

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_BETTER_AUTH_URL` to the address of your running backend (by default, `http://localhost:5000`).
