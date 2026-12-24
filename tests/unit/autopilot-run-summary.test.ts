import { describe, expect, it } from 'vitest';
import { describeAutopilotRun, type AutopilotRunFacts } from '@/domain/autopilot/runSummary';

const facts = (extra: Partial<AutopilotRunFacts> = {}): AutopilotRunFacts => ({
    title: 'The Last Lamp',
    isStarted: true,
    scenesLeft: 22,
    plannedScenesLeft: 3,
    wordsLeft: 28_412,
    planningModel: 'claude-sonnet-5-6',
    writingModel: 'claude-sonnet-5-6',
    pauseAt: 'never',
    ...extra
});

describe('describeAutopilotRun', () => {
    it('says what a new story will be', () => {
        expect(describeAutopilotRun(facts({ isStarted: false, wordsLeft: 6000 }))).toBe(
            'Plans and writes “The Last Lamp”, about 6,000 words, with claude-sonnet-5-6.'
        );
    });

    it('says what is left of a started one', () => {
        expect(describeAutopilotRun(facts())).toBe(
            'Writes the rest of “The Last Lamp”: 22 more scenes, about 28,000 words, with claude-sonnet-5-6. The scenes you planned are kept.'
        );
        expect(describeAutopilotRun(facts({ scenesLeft: 1, wordsLeft: -300 }))).toContain(
            '1 more scene, with'
        );
        expect(describeAutopilotRun(facts({ plannedScenesLeft: 0 }))).not.toContain('are kept');
    });

    it('names both models when they differ, without the service in front', () => {
        expect(
            describeAutopilotRun(facts({ planningModel: 'google/gemini-3-pro', pauseAt: 'sequence' }))
        ).toBe(
            'Writes the rest of “The Last Lamp”: 22 more scenes, about 28,000 words, with gemini-3-pro for the plan and claude-sonnet-5-6 for the text. The scenes you planned are kept. Pauses after every sequence.'
        );
    });

    it('says when only the check is left', () => {
        expect(describeAutopilotRun(facts({ scenesLeft: 0, wordsLeft: 0 }))).toBe(
            'Every scene of “The Last Lamp” is written. Checks the whole story and corrects what it finds, with claude-sonnet-5-6.'
        );
    });
});
