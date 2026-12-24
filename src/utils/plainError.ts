/**
 * @module utils/plainError
 * Services answer a failed call with JSON, and it ends up inside the error message. This keeps the
 * sentence in it and drops the rest.
 */

function sentenceIn(value: unknown): string {
    if (typeof value === 'string') return value.trim();
    if (!value || typeof value !== 'object') return '';
    const { error, message } = value as { error?: unknown; message?: unknown };
    return sentenceIn(message) || sentenceIn(error);
}

/** The message with a JSON answer in it replaced by that answer's own message. */
export function plainErrorText(message: string): string {
    const start = message.indexOf('{');
    const end = message.lastIndexOf('}');
    if (start < 0 || end < start) return message;
    try {
        const sentence = sentenceIn(JSON.parse(message.slice(start, end + 1)));
        return sentence ? `${message.slice(0, start)}${sentence}${message.slice(end + 1)}` : message;
    } catch {
        return message;
    }
}
