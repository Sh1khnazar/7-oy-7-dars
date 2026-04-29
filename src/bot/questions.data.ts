export interface Question {
  id: number;
  text: string;
  options: string[];
  correct: string;
}

export const QUIZ_DATA: { [key: string]: Question[] } = {
  math: [
    { id: 1, text: '15 + 27 = ?', options: ['32', '42', '52'], correct: '42' },
    { id: 2, text: '12 * 4 = ?', options: ['48', '44', '46'], correct: '48' },
    { id: 3, text: '81 / 9 = ?', options: ['7', '8', '9'], correct: '9' },
    { id: 4, text: '100 - 37 = ?', options: ['63', '53', '73'], correct: '63' },
    {
      id: 5,
      text: '2 ning 5-darajasi?',
      options: ['16', '32', '64'],
      correct: '32',
    },
    {
      id: 6,
      text: '√144 dan necha chiqadi?',
      options: ['12', '14', '11'],
      correct: '12',
    },
    {
      id: 7,
      text: '25 ning 4% i qancha?',
      options: ['1', '5', '10'],
      correct: '1',
    },
    {
      id: 8,
      text: "3x = 12 bo'lsa, x = ?",
      options: ['3', '4', '6'],
      correct: '4',
    },
    {
      id: 9,
      text: 'Eng kichik tub son?',
      options: ['1', '2', '3'],
      correct: '2',
    },
    {
      id: 10,
      text: '0.5 + 0.5 * 2 = ?',
      options: ['2', '1.5', '1'],
      correct: '1.5',
    },
  ],
  english: [
    {
      id: 1,
      text: 'I ___ to school every day.',
      options: ['go', 'goes', 'going'],
      correct: 'go',
    },
    {
      id: 2,
      text: 'She ___ a doctor.',
      options: ['am', 'is', 'are'],
      correct: 'is',
    },
    {
      id: 3,
      text: "Opposite of 'Big'?",
      options: ['Small', 'Large', 'Tall'],
      correct: 'Small',
    },
    {
      id: 4,
      text: "Past simple of 'Buy'?",
      options: ['Bought', 'Buyed', 'Boughted'],
      correct: 'Bought',
    },
    {
      id: 5,
      text: 'Which is a fruit?',
      options: ['Potato', 'Apple', 'Onion'],
      correct: 'Apple',
    },
    {
      id: 6,
      text: '___ you like coffee?',
      options: ['Are', 'Do', 'Does'],
      correct: 'Do',
    },
    {
      id: 7,
      text: 'The cat is ___ the table.',
      options: ['under', 'between', 'among'],
      correct: 'under',
    },
    {
      id: 8,
      text: 'I have ___ apple.',
      options: ['a', 'an', 'the'],
      correct: 'an',
    },
    {
      id: 9,
      text: 'They ___ playing football now.',
      options: ['am', 'is', 'are'],
      correct: 'are',
    },
    {
      id: 10,
      text: 'Capital of UK?',
      options: ['New York', 'London', 'Paris'],
      correct: 'London',
    },
  ],
};
