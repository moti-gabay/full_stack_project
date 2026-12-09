

export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 50;



export function toPositiveInt(value: unknown, fallback: number) {
    const n = Number(value);
    return Number.isInteger(n) && n >= 1 ? n : fallback;
}

export function escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function readSearch(value: unknown): string {
    return typeof value === "string" ? value.trim().slice(0, 100) : "";
}




