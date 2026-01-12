import { ApiError } from "./apiError";

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseDateOnly(input: unknown, fieldName: string): Date {
    if (typeof input !== "string" || !DATE_ONLY_RE.test(input)) {
        throw new ApiError(400, "VALIDATION_ERROR", `${fieldName} must be YYYY-MM-DD`);
    }

    const d = new Date(`${input}T00:00:00.000Z`);
    if (Number.isNaN(d.getTime())) {
        throw new ApiError(400, "VALIDATION_ERROR", `${fieldName} is not a valid date`);
    }
    return d;
}

export function formatDateOnly(d: Date): string {
    return d.toISOString().slice(0, 10);
}

export function daysInclusive(start: Date, end: Date): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    const diff = Math.floor((end.getTime() - start.getTime()) / msPerDay);
    return diff + 1;
}
