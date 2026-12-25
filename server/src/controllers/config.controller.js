import { readdir } from 'node:fs/promises';
import path from 'node:path';

const AUDIO = /\.(mp3|m4a|ogg|wav)$/i;

/** Finds the first audio file, so swapping the music only means swapping the file. */
async function findMusic(directories) {
  for (const directory of directories) {
    const files = await readdir(path.join(directory, 'audio')).catch(() => []);
    const track = files.filter((f) => AUDIO.test(f)).sort()[0];
    if (track) return `/audio/${encodeURIComponent(track)}`;
  }
  return null;
}

/** Everything returned here is public. Never add a secret to this response. */
export const createConfigController = ({ assetDirectories }) => async (_req, res) => {
  res.set('Cache-Control', 'no-cache').json({
    success: true,
    data: {
      title: 'A Little Universe for Rajalaxmi',
      recipientName: 'Rajalaxmi Priyadarshini Bisoi',
      musicUrl: await findMusic(assetDirectories),
    },
  });
};
