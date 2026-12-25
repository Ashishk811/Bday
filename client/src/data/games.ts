/** EDIT ME: every joke in the four games. Change the words freely; keep the number of entries or add more. */

export const gameList = [
  { id: 'catch', title: 'Catch the Cake', blurb: 'Dessert is falling from the sky. Sadly, so are vegetables.' },
  { id: 'candles', title: 'Candles With Trust Issues', blurb: 'Blow them all out. They have other plans.' },
  { id: 'gift', title: 'The Shy Gift', blurb: 'It is yours. It just does not want to talk about it.' },
  { id: 'exam', title: 'The Very Serious Birthday Exam', blurb: 'Five questions. No syllabus. Everybody panic.' },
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

export const examGame = {
  intro: 'Answer honestly. The examiner has already had two slices of cake.',
  questions: [
    {
      question: 'What is the correct size for a slice of birthday cake?',
      answers: [
        { text: 'A small, polite slice', reply: 'Incorrect, but adorable.' },
        { text: 'Half the cake', reply: 'Correct. The other half is for later.' },
        { text: 'The cake is the slice', reply: 'The examiner stood up and clapped.' },
      ],
    },
    {
      question: 'Everyone is singing “Happy Birthday” to you. What do you do with your hands?',
      answers: [
        { text: 'Clap along', reply: 'Applauding yourself. Powerful. Full marks.' },
        { text: 'Stand still and smile', reply: 'Correct. The longest 20 seconds known to science.' },
        { text: 'Conduct the orchestra', reply: 'The aunties in the back row finally came in on time.' },
      ],
    },
    {
      question: 'Someone says “You shouldn’t have!” about a gift. This means:',
      answers: [
        { text: 'They should have', reply: 'Correct. They absolutely should have.' },
        { text: 'It is a third photo frame', reply: 'A painful truth. Bonus mark for honesty.' },
        { text: 'Please return it', reply: 'Bold. The shop has been informed.' },
      ],
    },
    {
      question: 'How long is a birthday allowed to last?',
      answers: [
        { text: 'One day', reply: 'Such discipline. Such sadness.' },
        { text: 'One week', reply: 'Correct for beginners.' },
        { text: 'Until the next one', reply: 'The examiner has nothing left to teach you.' },
      ],
    },
    {
      question: 'What did you wish for when you blew out the candles?',
      answers: [
        { text: 'I cannot tell you', reply: 'Correct. This was a trap.' },
        { text: 'More wishes', reply: 'Our lawyers are looking into it.' },
        { text: 'For this exam to end', reply: 'Wow. Granted.' },
      ],
    },
  ],
  score: '110 out of 100',
  titles: [
    'Supreme Authority on Cake',
    'Chief Executive of Second Helpings',
    'Lifetime Member of the No‑Alarm Society',
    'Certified Professional Birthday Haver',
  ],
};
