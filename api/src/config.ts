export const MIN_RENTAL_DAYS = Number.parseInt(process.env.MIN_DAYS ?? "1", 10);
export const MAX_RENTAL_DAYS = Number.parseInt(process.env.MAX_DAYS ?? "30", 10);

function assertNonNegativeInt(name: string, value: number) {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`${name} must be a non-negative integer. Got: ${value}`);
    }
}

assertNonNegativeInt("MIN_RENTAL_DAYS", MIN_RENTAL_DAYS);
assertNonNegativeInt("MAX_RENTAL_DAYS", MAX_RENTAL_DAYS);

if (MIN_RENTAL_DAYS > MAX_RENTAL_DAYS) {
    throw new Error(
        `MIN_RENTAL_DAYS (${MIN_RENTAL_DAYS}) must be <= MAX_RENTAL_DAYS (${MAX_RENTAL_DAYS}).`
    );
}
