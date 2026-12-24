/**
 * @module pipeline/modelAccess
 * Whether the models a story needs can be called: a service that needs a key and has none, and
 * the errors that only the author can fix in Settings (a rejected key, an empty account).
 */

import { getEffectiveModelConfig } from '@/services/llm';
import { useSettingsStore } from '@/stores';
import { PROVIDER_NAMES, type ProviderId } from '@/types';
import { extractErrorMessage } from './context';

/** The services the story's steps would call without a key, the main one first. */
export function servicesMissingKey(): ProviderId[] {
    const settings = useSettingsStore.getState();
    const models = settings.getModelSettingsSnapshot();
    const keys: Partial<Record<ProviderId, string>> = {
        gemini: settings.apiKey || '',
        openrouter: settings.openRouterKey || '',
        nanogpt: settings.nanoGptKey || '',
        anthropic: settings.anthropicKey || ''
    };
    const roles = settings.enableReview ? (['dev', 'prose', 'review'] as const) : (['dev', 'prose'] as const);
    const used = new Set(roles.map((role) => getEffectiveModelConfig(role, models).provider as ProviderId));
    return [...used].filter((provider) => keys[provider] !== undefined && !keys[provider]?.trim());
}

/** The name of the first service in the way, or '' when every step can run. */
export function serviceMissingKey(): string {
    const [first] = servicesMissingKey();
    return first ? PROVIDER_NAMES[first] : '';
}

const KEY_REJECTED = /\b401\b|authorization failed|api key is missing/i;
const OUT_OF_CREDIT = /\b402\b|insufficient credits|out of credits|credit balance is too low/i;

/** What to tell the author when a call failed for a reason only Settings can fix, or ''. */
export function accessProblem(error: unknown): string {
    const message = extractErrorMessage(error);
    if (KEY_REJECTED.test(message)) return 'the API key was not accepted';
    if (OUT_OF_CREDIT.test(message)) return 'the account is out of credit';
    return '';
}
