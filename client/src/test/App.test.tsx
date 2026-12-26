import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { createStore } from '../app/store';
import { galleryPhotos } from '../data/galleryData';
import { candleGame, giftGame, popGame } from '../data/games';
import { letter } from '../data/letter';
import { wishes } from '../data/wishes';

const respond = (musicUrl: string | null) =>
  vi.fn(async () =>
    Response.json({
      success: true,
      data: { title: 'A Little Universe for Rajalaxmi', recipientName: 'Rajalaxmi Priyadarshini Bisoi', musicUrl },
    }),
  );

async function open() {
  const store = createStore();
  render(<App store={store} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open Your Birthday Surprise' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: 5000 });
  return store;
}

beforeEach(() => {
  vi.stubGlobal('fetch', respond('/audio/birthday.mp3'));
});

describe('the birthday page', () => {
  it('shows the invitation first, with one button that opens the page', async () => {
    const store = createStore();
    render(<App store={store} />);
    expect(screen.getByText('Someone special deserves something special…')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /skip intro/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Open Your Birthday Surprise' }));
    await waitFor(() => expect(store.getState().experience.introCompleted).toBe(true), { timeout: 5000 });
    await waitFor(() => expect(screen.queryByText('Someone special deserves something special…')).not.toBeInTheDocument(), {
      timeout: 5000,
    });
  });

  it('has every section with its heading', async () => {
    await open();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Happy Birthday Rajalaxmi Priyadarshini Bisoi');
    for (const name of [
      'Little Moments, Beautiful Memories',
      'A Collection of Beautiful Moments',
      'A Little Birthday Note For You',
      'Birthday Games',
      'One More Little Surprise!',
    ]) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
  });

  it('shows the drawn cake when WebGL is missing', async () => {
    await open();
    expect(screen.getByRole('img', { name: /birthday cake/ })).toBeInTheDocument();
  });

  it('opens the viewer, steps with the keyboard and closes', async () => {
    const store = await open();
    fireEvent.click(screen.getAllByRole('button', { name: /^Open photograph 1:/ })[0]!);
    const viewer = await screen.findByRole('dialog', { name: 'Photograph viewer' });
    const total = galleryPhotos.length;
    expect(within(viewer).getByText(`1 of ${total}`)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(within(viewer).getByText(`${total} of ${total}`)).toBeInTheDocument();
    fireEvent.click(within(viewer).getByRole('button', { name: 'Close' }));
    expect(store.getState().gallery.lightboxOpen).toBe(false);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('keeps the memories and the gallery apart in the viewer', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: /^View photograph 1:/ }));
    const viewer = await screen.findByRole('dialog', { name: 'Photograph viewer' });
    expect(within(viewer).getByText('1 of 10')).toBeInTheDocument();
    expect(within(viewer).getByRole('img', { name: 'Photograph 1 of 10' })).toBeInTheDocument();
  });

  it('replaces a photograph that fails to load with a message', async () => {
    await open();
    const image = screen.getAllByRole('img', { name: 'Photograph 1 of 10' })[0]!;
    fireEvent.error(image);
    expect(screen.getByText(/did not load/)).toBeInTheDocument();
  });

  it('lights all ten stars', async () => {
    await open();
    for (let i = 0; i < wishes.length; i += 1) fireEvent.click(screen.getByRole('button', { name: 'Light the next star' }));
    expect(screen.getByText('All ten are shining. R is for Rajalaxmi.')).toBeInTheDocument();
    expect(await screen.findByText(wishes[9]!.text)).toBeInTheDocument();
  });

  it('opens the letter', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Open the letter' }));
    const paper = await screen.findByRole('article', { name: 'Birthday letter' }, { timeout: 3000 });
    expect(paper).toHaveTextContent(letter.paragraphs[0]!);
    expect(paper).toHaveTextContent(letter.signature);
  });

  it('opens the gift and offers a replay', async () => {
    const store = await open();
    fireEvent.click(screen.getByRole('button', { name: 'Open the gift' }));
    expect(await screen.findByText('May your day be as beautiful as your dreams.', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(store.getState().experience.surpriseUnlocked).toBe(true);
    expect(screen.getByRole('button', { name: 'Replay the surprise' })).toBeInTheDocument();
  });

  it('ends the balloon game with the birthday message', async () => {
    const store = await open();
    fireEvent.click(screen.getByRole('button', { name: /Pop Pop Hooray/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start blasting' }));
    await waitFor(
      () => {
        for (const balloon of screen.queryAllByRole('button', { name: 'Balloon' })) fireEvent.pointerDown(balloon);
        expect(screen.getByRole('button', { name: 'Blast the golden balloon' })).toBeInTheDocument();
      },
      { timeout: 25_000, interval: 50 },
    );
    expect(screen.queryByText(popGame.finale.title)).not.toBeInTheDocument();
    for (let hit = 0; hit < popGame.boss.length; hit += 1) {
      expect(screen.getByText(popGame.boss[hit]!)).toBeInTheDocument();
      fireEvent.pointerDown(screen.getByRole('button', { name: 'Blast the golden balloon' }));
    }
    expect(screen.getByText(popGame.boom)).toBeInTheDocument();
    expect(await screen.findByText(popGame.finale.title, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(store.getState().games.bestPopSeconds).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Pick another game' }));
    expect(store.getState().games.openGame).toBeNull();
  }, 40_000);

  it('lets the shy gift run away before it gives up', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: /The Shy Gift/ }));
    await screen.findByText(giftGame.intro);
    for (const line of giftGame.dodges.slice(0, -1)) {
      fireEvent.click(screen.getByRole('button', { name: 'Catch the gift' }));
      expect(screen.getByText(line)).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Catch the gift' }));
    expect(screen.getByText(giftGame.caught)).toBeInTheDocument();
    const game = screen.getByRole('dialog');
    fireEvent.click(within(game).getByRole('button', { name: 'Open the gift' }));
    for (const layer of giftGame.layers) {
      expect(screen.getByText(layer)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Open this one too' }));
    }
    expect(screen.getByText(giftGame.reveal.title)).toBeInTheDocument();
  });

  it('wins the candle game when all seven are out together', async () => {
    const store = await open();
    fireEvent.click(screen.getByRole('button', { name: /Candles With Trust Issues/ }));
    await screen.findByText(candleGame.intro);
    for (let key = 1; key <= 7; key += 1) fireEvent.keyDown(window, { key: String(key) });
    expect(await screen.findByText(/^Darkness in/)).toBeInTheDocument();
    expect(store.getState().games.bestCandleSeconds).not.toBeNull();
  });

  it('disables the player when the server has no music', async () => {
    vi.stubGlobal('fetch', respond(null));
    await open();
    await waitFor(() => expect(screen.getByText('No music added')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Play music' })).toBeDisabled();
  });
});
