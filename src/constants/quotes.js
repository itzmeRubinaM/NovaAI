export const MOTIVATIONAL_QUOTES = [
  { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'Opportunities don\u2019t happen. You create them.', author: 'Chris Grosser' },
  { text: 'Your career is a marathon, not a sprint.', author: 'Unknown' },
  { text: 'Growth is uncomfortable because you\u2019ve never been here before.', author: 'Unknown' },
  { text: 'Don\u2019t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Unknown' },
  { text: 'The future depends on what you do today.', author: 'Mahatma Gandhi' },
  { text: 'A goal without a plan is just a wish.', author: 'Antoine de Saint-Exup\u00e9ry' },
  { text: 'Focus on progress, not perfection.', author: 'Unknown' },
];

export function getQuoteOfTheDay() {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return MOTIVATIONAL_QUOTES[dayIndex % MOTIVATIONAL_QUOTES.length];
}
