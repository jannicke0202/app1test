// Sources:
//   - Stack Overflow, "Remove accents/diacritics in a string in JavaScript" (normalize NFD + strip U+0300-U+036F):
//     https://stackoverflow.com/questions/990904/remove-accents-diacritics-in-a-string-in-javascript
//   - MDN, String.prototype.normalize():
//     https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize

/** Lowercases, trims, collapses spaces and strips accents so "  Karl  JOHAN " matches "karl johan". */
// Source (accent stripping): https://stackoverflow.com/questions/990904/remove-accents-diacritics-in-a-string-in-javascript
const normalize = (s: string) =>
    s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

export const isAnswerCorrect = (given: string, correct: string) =>
    normalize(given) === normalize(correct);