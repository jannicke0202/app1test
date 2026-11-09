/** Lowercases, trims, collapses spaces and strips accents so "  Karl  JOHAN " matches "karl johan". */
const normalize = (s: string) =>
    s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

export const isAnswerCorrect = (given: string, correct: string) =>
    normalize(given) === normalize(correct);