/** EDIT ME: every joke in the four games. Change the words freely; keep the number of entries or add more. */

export const gameList = [
  { id: 'catch', title: 'Catch the Cake', blurb: 'Dessert is falling from the sky. Sadly, so are vegetables.' },
  { id: 'candles', title: 'Candles With Trust Issues', blurb: 'Blow them all out. They have other plans.' },
  { id: 'gift', title: 'The Shy Gift', blurb: 'It is yours. It just does not want to talk about it.' },
  { id: 'pop', title: 'Pop Pop Hooray', blurb: 'Balloons with big egos. You, with a blaster. Do the maths.' },
] as const;

export type GameId = (typeof gameList)[number]['id'];

export const catchGame = {
  intro: 'Move the plate. Catch the sweets, dodge everything responsible. You have 30 seconds.',
  remarks: {
    cake: ['Cake secured.', 'Straight to the plate, straight to the heart.', 'Zero calories. It is the law today.'],
    laddu: ['Laddu! Double points, double joy.', 'Round, golden, perfect.'],
    gift: ['Free gift! Do not ask who sent it.', 'Wrapped badly, meant well.'],
    broccoli: ['Broccoli?! On a birthday?', 'Who invited the broccoli?', 'Healthy. How rude.'],
    alarm: ['An alarm clock. Pure villain behaviour.', 'It says 6 a.m. We do not.'],
    email: ['"Just a gentle reminder…" No.', 'An email. The audacity.'],
  },
  /** The first line whose score has been reached is shown. */
  results: [
    { from: 45, text: 'Bakeries now lower their shutters when they see you coming.' },
    { from: 28, text: 'Excellent plate work. The cake never stood a chance.' },
    { from: 12, text: 'A respectable amount of dessert was rescued today.' },
    { from: 1, text: 'You ate it before it could be counted. We understand.' },
    { from: -999, text: 'You collected mostly vegetables. Your dentist is very proud.' },
  ],
};

export const candleGame = {
  intro: 'Tap a candle to blow it out. All seven must be out at the same time.',
  remarks: [
    'It is back. It missed you.',
    'That one took it personally.',
    'Rude. You only just blew it out.',
    'The candle would like to speak to a manager.',
    'It says it was only resting.',
    'Nice try, says the candle.',
    'It has seen this trick before.',
  ],
  win: [
    { within: 8, text: 'The fire department would like to offer you a job.' },
    { within: 20, text: 'The candles have agreed to respect your boundaries.' },
    { within: 9999, text: 'They got tired first. It still counts.' },
  ],
};

export const giftGame = {
  intro: 'There is a present for you. Just catch it and open it.',
  dodges: [
    'Not yet!',
    'Buy me dinner first.',
    'I have a wrapping situation. Give me a minute.',
    'You were not supposed to see me like this.',
    'Have you tried asking nicely?',
    'I said nicely.',
    'My ribbon is ticklish!',
    'Okay. Wow. You are persistent.',
    'I should have skipped less cardio.',
  ],
  caught: 'Fine. I am out of breath. Open me.',
  layers: ['Inside the box is… a smaller box.', 'And inside that one… an even smaller box. Naturally.'],
  reveal: {
    title: 'One sock.',
    text: 'The other one is next year’s present. Please act surprised.',
  },
};

export const popGame = {
  intro: 'Twenty balloons, all very full of themselves. Blast every one. Then meet the boss.',
  /** How many small balloons must be blasted before the big one arrives. */
  goal: 20,
  bursts: ['Pop!', 'Bang!', 'Blam!', 'Poof!', 'Pow!'],
  remarks: [
    'It was full of hot air anyway.',
    'That one never saw you coming.',
    'The others saw that.',
    'Clean shot. Messy balloon.',
    'It had such an inflated ego.',
    'Nobody liked that one.',
    'The confetti budget is gone.',
    'Somewhere, a clown is crying.',
  ],
  escaped: ['One got away. It will tell the others.', 'It escaped. Smugly.', 'That one is living its best life.'],
  /** The big golden balloon. The first line greets it, and each blast shows the next one. Add lines to make it tougher. */
  boss: [
    'Oh no. This one is the manager.',
    'It barely felt that.',
    'It is… getting bigger?',
    'That cannot be good.',
    'Hold on to your cake.',
    'One more. Cover your ears.',
  ],
  boom: 'BOOM!',
  finale: {
    title: 'Happy Birthday, Rajalaxmi!',
    text: 'Twenty‑one brave balloons gave everything for this message.',
  },
};
