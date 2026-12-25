import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { createStore } from '../app/store';
import { letter } from '../data/letter';
import { wishes } from '../data/wishes';

const respond = (musicUrl: string | null) =>
  vi.fn(async () =>
    Response.json({
      success: true,
      data: { title: 'A Little Universe for Rajalaxmi', recipientName: 'Rajalaxmi Priyadarshini Bisoi', musicUrl },
    }),
  );

function open() {
  const store = createStore();
  render(<App store={store} />);
  fireEvent.click(screen.getByRole('button', { name: 'Skip intro' }));
  return store;
}

beforeEach(() => {
  vi.stubGlobal('fetch', respond('/audio/birthday.mp3'));
});

describe('the birthday page', () => {
  it('shows the invitation first and the page after skipping it', () => {
    const store = createStore();
    render(<App store={store} />);
    expect(screen.getByText('Someone special deserves something special…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open Your Birthday Surprise' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Skip intro' }));
    expect(store.getState().experience.introCompleted).toBe(true);
    expect(screen.queryByText('Someone special deserves something special…')).not.toBeInTheDocument();
  });

  it('has every section with its heading', () => {
    open();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Happy Birthday Rajalaxmi Priyadarshini Bisoi');
    for (const name of [
      'Little Moments, Beautiful Memories',
      'A Collection of Beautiful Moments',
      'A Little Birthday Note For You',
      'One More Little Surprise!',
    ]) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
  });

  it('shows the drawn cake when WebGL is missing', () => {
    open();
    expect(screen.getByRole('img', { name: /birthday cake/ })).toBeInTheDocument();
  });

  it('opens the viewer, steps with the keyboard and closes', async () => {
    const store = open();
    fireEvent.click(screen.getAllByRole('button', { name: /^Open photograph 1:/ })[0]!);
    const viewer = await screen.findByRole('dialog', { name: 'Photograph viewer' });
    expect(within(viewer).getByText('1 of 10')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(within(viewer).getByText('10 of 10')).toBeInTheDocument();
    fireEvent.click(within(viewer).getByRole('button', { name: 'Close' }));
    expect(store.getState().gallery.lightboxOpen).toBe(false);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('replaces a photograph that fails to load with a message', () => {
    open();
    const image = screen.getAllByRole('img', { name: 'Photograph 1 of 10' })[0]!;
    fireEvent.error(image);
    expect(screen.getByText(/did not load/)).toBeInTheDocument();
  });

  it('lights all ten stars', async () => {
    open();
    for (let i = 0; i < wishes.length; i += 1) fireEvent.click(screen.getByRole('button', { name: 'Light the next star' }));
    expect(screen.getByText('All ten are shining. R is for Rajalaxmi.')).toBeInTheDocument();
    expect(await screen.findByText(wishes[9]!.text)).toBeInTheDocument();
  });

  it('opens the letter', async () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Open the letter' }));
    const paper = await screen.findByRole('article', { name: 'Birthday letter' }, { timeout: 3000 });
    expect(paper).toHaveTextContent(letter.paragraphs[0]!);
    expect(paper).toHaveTextContent(letter.signature);
  });

  it('opens the gift and offers a replay', async () => {
    const store = open();
    fireEvent.click(screen.getByRole('button', { name: 'Open the gift' }));
    expect(await screen.findByText('May your day be as beautiful as your dreams.', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(store.getState().experience.surpriseUnlocked).toBe(true);
    expect(screen.getByRole('button', { name: 'Replay the surprise' })).toBeInTheDocument();
  });

  it('disables the player when the server has no music', async () => {
    vi.stubGlobal('fetch', respond(null));
    open();
    await waitFor(() => expect(screen.getByText('No music added')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Play music' })).toBeDisabled();
  });

  it('lets the visitor reduce motion', async () => {
    const store = open();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reduce motion: off' })));
    expect(store.getState().ui.preferences.reducedMotion).toBe(true);
    localStorage.clear();
  });
});
