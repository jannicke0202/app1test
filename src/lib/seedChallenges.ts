// Sample challenge texts and coordinates generated with Claude (AI), see comment below and the portfolio.
// Sources:
//   - Firestore, Add data: https://firebase.google.com/docs/firestore/manage-data/add-data

import { createChallenge, getChallenges } from "@/api/challengeApi";
import { ChallengeInput } from "@/constants/types";

// Real Oslo landmarks so the challenges also make sense on the map later. 
// credit claude ai for expamples and coordinates. 
const SAMPLE: ChallengeInput[] = [
    {
        title: "Vigeland Monolith",
        description: "Find the giant granite monolith in Frogner Park.",
        question: "How many human figures are carved into the monolith? (hint: the plaque says)",
        correctAnswer: "121",
        latitude: 59.9269, longitude: 10.7007, radiusMeters: 150,
        category: "Landmark", difficulty: "easy", points: 10,
    },
    {
        title: "Royal Palace Guard",
        description: "Visit the Royal Palace and take a photo of the front entrance.",
        question: "Which statue stands in front of the palace?",
        correctAnswer: "Karl Johan",
        latitude: 59.9171, longitude: 10.7275, radiusMeters: 120,
        category: "Photo", difficulty: "easy", points: 10,
    },
    {
        title: "Opera House Roof",
        description: "Walk up the sloping roof of the Oslo Opera House.",
        question: "What material covers the roof?",
        correctAnswer: "Marble",
        latitude: 59.9075, longitude: 10.7527, radiusMeters: 100,
        category: "Landmark", difficulty: "medium", points: 20,
    },
    {
        title: "Akershus Fortress Gate",
        description: "Find the main gate of the medieval fortress.",
        question: "What is written on the sign by the entrance?",
        correctAnswer: "Akershus",
        latitude: 59.9078, longitude: 10.7369, radiusMeters: 100,
        category: "Sign", difficulty: "medium", points: 20,
    },
];

/** Inserts the sample challenges, but only if the collection is empty. */
export async function seedChallenges(uid: string): Promise<number> {
    if ((await getChallenges()).length > 0) return 0;
    await Promise.all(SAMPLE.map((c) => createChallenge(c, uid)));
    return SAMPLE.length;
}