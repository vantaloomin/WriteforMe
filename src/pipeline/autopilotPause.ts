/**
 * @module pipeline/autopilotPause
 * How an Autopilot step ends. Either the run goes on after a short rest, or it is switched off
 * with the reason in a message that stays until the author has seen it.
 */

import { sleepUnlessStopped } from '@/services/llm';
import { extractErrorMessage, type PipelineRuntimeContext } from './context';
import { accessProblem } from './modelAccess';

export interface EndAutopilotOptions {
    type?: 'error' | 'warning' | 'info' | 'success';
    /** The view where the author can act on it; see docs/TOASTS.md. */
    goTo?: string;
}

/** Ends the run. Returns false, which is what a step answers when there is nothing more to do. */
export function endAutopilotRun(
    ctx: PipelineRuntimeContext,
    message: string,
    { type = 'error', goTo }: EndAutopilotOptions = {}
): false {
    ctx.setContinuousAutopilot?.(false);
    const running = ctx.getContinuousAutopilotRef?.();
    if (running) running.current = false;
    ctx.setLoading(false);
    ctx.showToast(message, type, { goTo, durationMs: 0, isRunEnd: true });
    return false;
}

/** Ends the run after a step failed. `where` reads after "stopped": "at Sequence 1, Scene 2". */
export function stopAutopilotOnError(
    ctx: PipelineRuntimeContext,
    where: string,
    error: unknown
): false {
    const access = accessProblem(error);
    return access
        ? endAutopilotRun(ctx, `Autopilot stopped: ${access}`, { goTo: 'settings' })
        : endAutopilotRun(ctx, `Autopilot stopped ${where}: ${extractErrorMessage(error)}`);
}

/** Rests between two steps. Answers whether the run goes on, as a step does. */
export async function coolDown(
    ctx: PipelineRuntimeContext,
    ms: number,
    reason: string
): Promise<boolean> {
    if (ctx.getContinuousAutopilotRef?.()?.current !== false) {
        ctx.logPipelineDelay?.('Autopilot Cooldown', ms, reason);
        await sleepUnlessStopped(ms);
    }
    ctx.setLoading(false);
    return ctx.getContinuousAutopilotRef?.()?.current !== false;
}
