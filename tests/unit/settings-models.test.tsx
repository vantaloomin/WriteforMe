import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_THINKING_BUDGETS, budgetsOfPreset, thinkingPresetOf } from '@/config';
import { getEffectiveModelConfig } from '@/services/llm';
import { useUiStore } from '@/stores';
import { SettingsModelsTab } from '@/views/settings/SettingsModelsTab';
import type { SettingsModelsTabProps } from '@/views/settings/settingsTypes';
import { mountSettings, type SettingsValues } from './helpers/settingsHarness';

const offline = { online: false };
const START: SettingsValues = {
    devProvider: 'gemini',
    apiProvider: 'gemini',
    devModel: 'gemini-pro-latest',
    apiKey: 'key',
    openRouterKey: '',
    nanoGptKey: '',
    anthropicKey: '',
    geminiModel: '',
    openRouterModel: '',
    nanoGptModel: '',
    anthropicModel: 'claude-sonnet-5-6',
    koboldModel: '',
    basaltModel: '',
    codexModel: '',
    claudeModel: '',
    openRouterMaxTokens: 65536,
    koboldUrl: '',
    basaltUrl: '',
    codexUrl: '',
    claudeUrl: '',
    codexModelsList: [],
    claudeModelsList: [{ id: 'sonnet', display_name: 'Sonnet' }],
    codexStatus: offline,
    claudeStatus: offline,
    basaltStatus: offline,
    savedModels: [],
    modelSearchQuery: '',
    searchResults: [{ id: 'gemini-flash-latest' }],
    isModelDropdownOpen: false,
    reviewProvider: '',
    reviewModel: '',
    reviewModelSearchQuery: '',
    reviewSearchResults: [],
    isReviewModelDropdownOpen: false,
    proseProvider: '',
    proseModel: '',
    proseModelSearchQuery: '',
    proseSearchResults: [],
    isProseModelDropdownOpen: false,
    embeddingProvider: 'gemini',
    apiTimeout: 300,
    enableThinkingAct: true,
    enableThinkingScene: true,
    enableThinkingWriting: true,
    thinkingBudgetAct: 16384,
    thinkingBudgetStoryArc: 16384,
    thinkingBudgetScene: 16384,
    thinkingBudgetWriting: 16384
};

const CHECKS = 'Model for checks and memory';
const SEARCH = 'Search the story by meaning';

describe('the Models tab', () => {
    let tab: ReturnType<typeof mountSettings<SettingsModelsTabProps>>;
    const mount = (values: SettingsValues = {}) => {
        tab = mountSettings(SettingsModelsTab, {
            ...START,
            ...values,
            saveModel: vi.fn(),
            deleteModel: vi.fn(),
            handleCatalogRefresh: vi.fn(),
            getEffectiveModelConfig: (role: 'prose' | 'review') =>
                getEffectiveModelConfig(role, tab?.values() ?? START)
        });
    };
    const thinking = (label: string) =>
        [...tab.host.querySelectorAll('[aria-label="Thinking before an answer"] label')]
            .find((el) => el.textContent === label)!
            .querySelector('input')!;
    const keyFields = () =>
        [...tab.host.querySelectorAll('label')].flatMap(
            (l) => l.textContent?.match(/^(.+) API key$/)?.[1] ?? []
        );
    const budgets = () => {
        const v = tab.values();
        return [
            v.thinkingBudgetAct,
            v.thinkingBudgetStoryArc,
            v.thinkingBudgetScene,
            v.thinkingBudgetWriting
        ];
    };

    beforeEach(() =>
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => new Response('{}', { status: 200 }))
        )
    );
    afterEach(() => {
        tab?.unmount();
        vi.unstubAllGlobals();
    });

    it('has one choice for how long the model thinks, and one per step for who wants it', () => {
        mount();
        expect(thinking('Long').checked).toBe(true);
        expect(tab.host.textContent).not.toContain('Sequences and scenes');
        act(() => thinking('Short').click());
        expect(budgets()).toEqual([2048, 2048, 2048, 2048]);

        act(() => thinking('By step').click());
        const steps = [...tab.host.querySelectorAll('label')].filter((l) => l.querySelector('select'));
        const arc = steps.find((l) => l.textContent?.startsWith('Story arc'))!.querySelector('select')!;
        act(() => {
            arc.value = '0';
            arc.dispatchEvent(new Event('change', { bubbles: true }));
        });
        // The arc and the acts share a switch: turning one off leaves the other alone.
        expect(budgets()).toEqual([2048, 0, 2048, 2048]);
        expect(tab.values().enableThinkingAct).toBe(true);
        expect(thinking('By step').checked).toBe(true);
    });

    it('shows steps that were switched off as off, and starts new authors on medium', () => {
        mount({ enableThinkingScene: false });
        expect(thinking('By step').checked).toBe(true);
        expect(thinkingPresetOf(DEFAULT_THINKING_BUDGETS)).toBe('medium');
        expect(thinkingPresetOf(budgetsOfPreset('long'))).toBe('long');
        expect(thinkingPresetOf({ ...budgetsOfPreset('long'), act: 8192 })).toBeNull();
    });

    it('asks for the key of a service once, under the row that uses it', () => {
        mount();
        expect(keyFields()).toEqual(['Gemini']);
        tab.pick(SEARCH, 'openrouter');
        expect(keyFields()).toEqual(['Gemini', 'OpenRouter']);
        // The search gets no answer in words, so there is no longest one to set.
        expect(tab.host.textContent).not.toContain('Longest answer');
        tab.pick(CHECKS, 'openrouter');
        expect(keyFields()).toEqual(['Gemini', 'OpenRouter']);
        expect(tab.host.textContent).toContain('These steps do not run until it has a key');
        expect(tab.host.textContent).toContain('Longest answer');

        act(() => tab.button('Keys and addresses of other services').click());
        expect(keyFields()).toEqual(['Gemini', 'OpenRouter', 'nano-GPT', 'Anthropic']);
        expect(tab.host.textContent).toContain('KoboldCPP address');
    });

    it('gives a step a model of its own, without the id of another service', () => {
        mount();
        expect(tab.labelled(`${CHECKS}: search`)).toBeNull();
        tab.pick(CHECKS, 'gemini');
        const search = tab.labelled<HTMLInputElement>(`${CHECKS}: search`)!;
        tab.type(search, 'gemini-small');
        act(() => search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
        expect(tab.values()).toMatchObject({ reviewProvider: 'gemini', reviewModel: 'gemini-small' });

        tab.pick(CHECKS, 'anthropic');
        expect(tab.values()).toMatchObject({ reviewProvider: 'anthropic', reviewModel: '' });
        expect(tab.host.textContent).toContain('claude-sonnet-5-6');
        tab.pick(CHECKS, 'claude');
        tab.pick(CHECKS, '');
        expect(tab.values()).toMatchObject({ reviewProvider: '', reviewModel: '' });
    });

    it('keeps the last model of each service', () => {
        mount();
        const search = tab.labelled<HTMLInputElement>('Model: search')!;
        act(() => search.focus());
        const found = [...tab.host.querySelectorAll('li button')].find(
            (b) => b.textContent === 'gemini-flash-latest'
        );
        act(() => (found as HTMLButtonElement).click());
        expect(tab.values()).toMatchObject({
            devModel: 'gemini-flash-latest',
            geminiModel: 'gemini-flash-latest'
        });
        expect(tab.host.querySelector('li')).toBeNull();
    });

    it('says what a missing key does to the search, and where to rebuild it after a change', () => {
        mount({ devProvider: 'anthropic', anthropicKey: 'key', apiKey: '' });
        expect(tab.host.textContent).toContain('Until it has a key, facts are found by their words alone');
        expect(tab.host.querySelector('[role="alert"]')).toBeNull();
        tab.pick(SEARCH, 'basalt');
        const setView = vi.spyOn(useUiStore.getState(), 'setView');
        act(() => tab.button('“Rebuild the search” on Memory').click());
        expect(useUiStore.getState().view).toBe('inspector');
        setView.mockRestore();
    });
});
