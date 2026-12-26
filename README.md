# A Little Universe for Rajalaxmi

An interactive 3D birthday website. React and Three.js on the front, one small Express server behind it.

## Run it on your computer

You need Node.js 26 LTS (22.22+ and 24.15+ also work).

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 5000 and Vite forwards `/api` to it.

The `.env` files are optional for local work, because every setting has a default. To change one, copy the matching block from `.env.example` into `server/.env` or `client/.env`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and the API with live reload |
| `npm run photos` | Rebuilds the **Memories** section from the `photos/` folder |
| `npm run photos:gallery` | Rebuilds the **Gallery** section from the `gallery-photos/` folder |
| `npm run build` | Checks the photographs and types, then builds the site into `client/dist` |
| `npm start` | Serves the built site and the API from one server on port 5000 |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:e2e` | Browser tests against the production build (Playwright) |

For the browser tests, run `npx playwright install chromium` once and `npm run build` first.

### Behind a company proxy

If `npm install` stops with a certificate or connection error, tell npm about the proxy and its certificate:

```bash
npm config set proxy http://your-proxy:port
npm config set https-proxy http://your-proxy:port
npm config set cafile /path/to/company-root-ca.pem
```

## Make it hers

### 1. Put in the real photographs

The two photograph sections are separate. Each has its own folder and its own command.

**Gallery section** (currently 25 sample pictures):

1. Put your photographs in `gallery-photos/` and delete the ones you do not want. Any file name works. JPG, JPEG, PNG, WebP, AVIF and TIFF work.
2. Run `npm run photos:gallery`.

They appear in the order of their file names, and there can be any number of them. The titles shown on them are in `client/src/data/galleryWords.ts`. The Memories section is not touched.

**Memories section** (exactly ten):

1. Delete the files in `photos/`.
2. Add your ten, named `photo-01` to `photo-10`. JPG, PNG, WebP, AVIF and TIFF work. Export iPhone HEIC files as JPG first.
3. Run `npm run photos`.

If one is missing or unreadable, the command names it and stops. The originals are never changed or published. The copies on the site are smaller and carry no location or camera data. Both sections choose their layout from the shapes of the photographs, so portrait and landscape both work.

`npm run photos` replaces the ten memories with whatever is in `photos/`, so only run it when that folder holds the photographs you want.

### 2. Edit the words

| File in `client/src/data/` | What it holds |
| --- | --- |
| `memories.ts` | Heading, caption, description and crop position for each photograph in Memories |
| `galleryWords.ts` | A short title for each photograph in the Gallery |
| `letter.ts` | The birthday letter and **your name** as the signature |
| `wishes.ts` | The ten wishes behind the stars |
| `games.ts` | Every joke and result in the four games |

Write a real description in `alt` for each photograph in Memories. Screen readers read it aloud. If a card cuts off a face, change that photograph's `focus`.

### 3. Change the music

`client/public/audio/birthday.mp3` is an original music-box piece made for this project, so it is free to use here. To use another track, replace that file with any MP3, M4A, OGG or WAV that you have permission to use. The server finds it by itself. If the folder is empty, the player says so and switches itself off. Music never starts until the visitor presses play.

## Put it online

### Render, as one web service (recommended)

1. Push this folder to a **private** GitHub repository.
2. In Render choose **New > Blueprint** and pick the repository. `render.yaml` fills in everything.
3. Open the address Render gives you.

To set it up by hand, create a **Web Service** instead:

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Environment | `NODE_VERSION=26`, `NODE_ENV=production`, `LOG_LEVEL=info` |

`--include=dev` is needed. With `NODE_ENV=production`, npm would otherwise skip the build tools.

Free services go to sleep when nobody visits, and the first visit after that is slow. Open the link yourself a few minutes before you share it.

Any other host that runs Node works the same way: build, then `npm start`. The server listens on `0.0.0.0` and uses the host's `PORT`.

### Environment variables

Set these in the hosting dashboard. Never upload a `.env` file.

| Variable | Needed? | Meaning |
| --- | --- | --- |
| `PORT` | Set by the host | Defaults to 5000 |
| `NODE_ENV` | Yes, online | `production` |
| `LOG_LEVEL` | No | `info` by default |
| `APP_BASE_URL` | With a custom domain | Public address, used for the preview image when the link is shared. Render's own address is detected |
| `CLIENT_ORIGIN` | Only when split | Address of the frontend when it is hosted elsewhere |
| `VITE_API_BASE_URL` | Only when split | Read at build time. Defaults to `/api` |

Everything that starts with `VITE_` ends up in public JavaScript. Never put a secret there. The server checks its variables when it starts and names any that are wrong.

### Frontend and backend on different hosts

1. Build the frontend with `VITE_API_BASE_URL=https://your-api.example/api` and publish `client/dist` on a static host.
2. Run the server with `CLIENT_ORIGIN=https://your-site.example`.
3. In `client/index.html`, replace `__APP_BASE_URL__` with the site's address. Normally the Express server does this.

## Privacy

Photographs on a public website can be opened by anyone who knows or finds their address. This site asks search engines not to list it, but that is a request and not a lock. An address nobody has been told is not protection either. Only publish photographs that Rajalaxmi would be happy to see online, and take the site down when it has served its purpose. If you need real access control, put the site behind a password at the hosting level.

`photos/` and the pictures in `gallery-photos/` are excluded from Git because originals can contain location data.

## How it is put together

```
client/
  public/images/gallery/         web-ready Memories photographs (made by npm run photos)
  public/images/gallery-photos/  web-ready Gallery photographs (made by npm run photos:gallery)
  public/audio/            background music
  src/app/                 Redux store and typed hooks
  src/features/            experience, gallery, games, music and ui slices
  src/components/          one folder per section, plus shared pieces
  src/data/                all editable words
  src/services/            API client, music and scrolling
  src/pages/BirthdayPage   puts the sections in order
server/
  src/config/              environment validation
  src/routes, controllers  GET /api/health and GET /api/config
  src/middleware/          security headers, rate limit, errors, static site
photos/                    your originals for Memories (never published)
gallery-photos/            your originals for the Gallery (never published)
scripts/                   photograph processing and checks
e2e/                       browser tests
```

- **3D loads after the page.** Without WebGL, or if a phone drops the 3D context, a drawn cake and gift take over.
- **Weaker devices do less.** Phones get fewer objects and no real-time shadows, and the picture softens before it stutters. Scenes stop rendering when they are off screen.
- **Motion can be turned off.** The site follows the device's reduced-motion setting.
- **Games load when opened.** Each of the four is its own small download, and best scores last for the visit only.
- **Colours live in one file.** Change the lavender theme in `client/src/styles/tokens.css`.
- **There are no write endpoints and no database**, because nothing here needs one.

## Good to know

- The browser console shows `THREE.Clock: This module has been deprecated`. It comes from inside React Three Fiber 9 and is harmless.
- On a Mac, port 5000 may be taken by AirPlay Receiver. Set `PORT=5001` in `server/.env` and `API_PROXY_TARGET=http://localhost:5001` in `client/.env`.
- On iPhone, the ring/silent switch can mute website music.
