import axios from "axios";

export const api = axios.create({
    baseURL: "/api",
    timeout: 15000
});

export function getApiErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        const data = err.response?.data as any;
        const msg = data?.error?.message;
        if (typeof msg === "string" && msg.trim()) return msg;

        if (err.response) return `Ошибка API: ${err.response.status}`;
        return `Ошибка сети: ${err.message}`;
    }
    return "Неизвестная ошибка";
}
