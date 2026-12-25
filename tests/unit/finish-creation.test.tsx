import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SceneLensSelect } from '@/components';
import type { PipelineRuntimeContext, PipelineStory } from '@/pipeline/context';
import { useSettingsStore } from '@/stores';
import type { CastMember } from '@/types';
import { DashboardInitializationBanner } from '@/views/dashboard/DashboardInitializationBanner';

const { arc, interview } = vi.hoisted(() => ({
    arc: vi.fn(async () => undefined),
    interview: vi.fn()
}));
vi.mock('@/pipeline/storyArcGenerator', () => ({ generateStoryArc: arc }));
vi.mock('@/pipeline/continuityCharacterSpawn', async (original) => ({
    ...(await original<object>()),
    getCharacterDetails: interview
}));
const { finishCreation } = await import('@/pipeline/finishCreation');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const stopped = (): PipelineStory =>
    ({
        id: 's1',
        concept: 'A clerk hides a ledger.',
        status_quo: 'The tide office opens at six.',
        user_edited: { 'cast.C2.core_desire': true },
        cast: [
            {
                id: 'C1',
                name: 'Mara',
                core_desire: 'To be left alone',
                details: { deep_profile: 'I sort the post.' }
            },
            { id: 'C2', name: 'Tom', core_desire: 'A boat of his own' }
        ]
    }) as unknown as PipelineStory;

function contextFor(start: PipelineStory) {
    let story = start;
    const ctx = {
        getStory: () => story,
        updateStoryById: async (_id: string, change: (prev: PipelineStory) => PipelineStory) =>
            (story = change(story)),
        getEffectiveModelConfig: () => ({ provider: 'anthropic' }),
        setLoading: vi.fn(),
        setLoadingStep: vi.fn(),
        setInitializingStoryId: vi.fn(),
        setActivePipelineWork: vi.fn(),
        showToast: vi.fn()
    };
    return { ctx: ctx as unknown as PipelineRuntimeContext, spies: ctx, story: () => story };
}

const answer = async (_ctx: unknown, name: string, cast: Array<CastMember & Record<string, unknown>>) => {
    const member = cast.find((c) => c.name === name)!;
    member.details = { deep_profile: 'I mend nets.' };
    member.voice_sample = 'I mend nets.';
    member.core_desire = 'Something the model made up';
};

const roots: Root[] = [];
function show(element: React.ReactElement): HTMLElement {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    roots.push(root);
    act(() => root.render(element));
    return host;
}

afterEach(() => {
    act(() => roots.splice(0).forEach((root) => root.unmount()));
    document.body.innerHTML = '';
    vi.clearAllMocks();
});

describe('a creation that was stopped', () => {
    it('interviews only who is missing, then plans the arc with what they said', async () => {
        interview.mockImplementation(answer);
        const { ctx, spies, story } = contextFor(stopped());
        await finishCreation(ctx);
        expect(interview.mock.calls.map((call) => call[1])).toEqual(['Tom']);
        const [mara, tom] = story().cast as Array<CastMember & Record<string, unknown>>;
        expect(mara.details).toEqual({ deep_profile: 'I sort the post.' });
        expect(tom.voice_sample).toBe('I mend nets.');
        expect(tom.core_desire).toBe('A boat of his own');
        expect(arc).toHaveBeenCalledWith(ctx, story());
        expect(spies.setInitializingStoryId.mock.calls).toEqual([['s1'], [null]]);
        expect(spies.setLoading).toHaveBeenLastCalledWith(false);
    });

    it('says so when an interview fails, and leaves the arc for the next try', async () => {
        interview.mockRejectedValue(new Error('the service is down'));
        const { ctx, spies } = contextFor(stopped());
        vi.spyOn(console, 'error').mockImplementation(() => {});
        await finishCreation(ctx);
        expect(arc).not.toHaveBeenCalled();
        expect(spies.showToast.mock.calls[0][0]).toMatch(/^Interviews not finished: /);
        expect(spies.setInitializingStoryId).toHaveBeenLastCalledWith(null);
    });

    const banner = (story: PipelineStory, loading = false, finish = vi.fn()) =>
        show(
            <DashboardInitializationBanner
                story={story as never}
                loading={loading}
                initializingStoryId={null}
                initStory={vi.fn()}
                finishCreation={finish}
            />
        );

    it('is shown on the Overview with what is done and a way on', () => {
        const finish = vi.fn();
        const host = banner(stopped(), false, finish);
        expect([...host.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
            'Cast and world',
            'Interviews, 1 of 2',
            'Story arc'
        ]);
        act(() => host.querySelector('button')!.click());
        expect(finish).toHaveBeenCalledTimes(1);
    });

    it('is not shown once there is an arc or acts, or while something runs', () => {
        expect(banner({ ...stopped(), core_thematic_argument: 'Owning up is cheaper.' }).textContent).toBe(
            ''
        );
        expect(banner({ ...stopped(), acts: [{ number: 1 }] } as unknown as PipelineStory).textContent).toBe(
            ''
        );
        expect(banner(stopped(), true).textContent).toBe('');
    });
});

describe('a lens on a scene while lenses are off', () => {
    it('can be turned on where it is picked', () => {
        useSettingsStore.setState({ enableNarrativeLenses: false });
        const modes = { BASELINE_NEUTRAL: {}, SUSPENSE: {} };
        const host = show(
            <SceneLensSelect value="SUSPENSE" modes={modes} enabled={false} onChange={vi.fn()} />
        );
        act(() => host.querySelector('button')!.click());
        expect(useSettingsStore.getState().enableNarrativeLenses).toBe(true);
    });
});
