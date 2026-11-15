// Own validation logic. Limits mirror validChallenge() in firestore.rules.
// Sources:
//   - MDN, Number.isInteger(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isInteger
//   - TypeScript, Utility types (Partial, Record): https://www.typescriptlang.org/docs/handbook/utility-types.html

import { Challenge, ChallengeInput, Difficulty } from "@/constants/types";

/** Raw form values. Numbers stay strings until validated. */
export interface ChallengeFormValues {
    title: string;
    description: string;
    question: string;
    correctAnswer: string;
    category: string;
    difficulty: Difficulty;
    latitude: string;
    longitude: string;
    radiusMeters: string;
    points: string;
}

/** Pre-fills the edit form from an existing challenge. */
export function challengeToFormValues(c: Challenge): ChallengeFormValues {
    return {
        title: c.title,
        description: c.description,
        question: c.question,
        correctAnswer: c.correctAnswer,
        category: c.category,
        difficulty: c.difficulty,
        latitude: String(c.latitude),
        longitude: String(c.longitude),
        radiusMeters: String(c.radiusMeters),
        points: String(c.points),
    };
}

export type FormErrors = Partial<Record<keyof ChallengeFormValues, string>>;

/** Accepts both "59.91" and "59,91" (Norwegian keyboards use comma). */
const toNumber = (s: string) => Number(s.trim().replace(",", "."));

export function validateChallengeForm(v: ChallengeFormValues): {
    errors: FormErrors;
    input: ChallengeInput | null;
} {
    const errors: FormErrors = {};

    if (v.title.trim().length < 3) errors.title = "Title must be at least 3 characters.";
    if (v.description.trim().length < 10) errors.description = "Description must be at least 10 characters.";
    if (v.question.trim().length < 5) errors.question = "Enter a question (at least 5 characters).";
    if (!v.correctAnswer.trim()) errors.correctAnswer = "Enter the correct answer.";
    if (!v.category.trim()) errors.category = "Enter a category, e.g. Landmark.";

    const lat = toNumber(v.latitude);
    const lon = toNumber(v.longitude);
    const radius = toNumber(v.radiusMeters);
    const points = toNumber(v.points);

    if (!v.latitude.trim() || isNaN(lat) || lat < -90 || lat > 90) errors.latitude = "Latitude must be between -90 and 90.";
    if (!v.longitude.trim() || isNaN(lon) || lon < -180 || lon > 180) errors.longitude = "Longitude must be between -180 and 180.";
    if (!v.radiusMeters.trim() || isNaN(radius) || radius < 10 || radius > 5000) errors.radiusMeters = "Radius must be between 10 and 5000 meters.";
    if (!v.points.trim() || !Number.isInteger(points) || points < 1 || points > 100) errors.points = "Points must be a whole number from 1 to 100.";

    if (Object.keys(errors).length > 0) return { errors, input: null };

    return {
        errors,
        input: {
            title: v.title.trim(),
            description: v.description.trim(),
            question: v.question.trim(),
            correctAnswer: v.correctAnswer.trim(),
            category: v.category.trim(),
            difficulty: v.difficulty,
            latitude: lat,
            longitude: lon,
            radiusMeters: radius,
            points,
        },
    };
}