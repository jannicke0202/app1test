// Own constants. Colour values taken from the Tailwind CSS default palette: https://tailwindcss.com/docs/colors

import { ChallengeStatus } from "@/constants/types";

/** Marker colors per status, shared by the native and web map. */
export const STATUS_COLORS: Record<ChallengeStatus, string> = {
    not_started: "#dc2626",
    in_progress: "#d97706",
    completed: "#16a34a",
};