/**
 * @module domain/autopilot/runSummary
 * What the author is told before an Autopilot run starts: what is left to do, how long it is
 * and which model does it. Pure.
 */

import { AUTOPILOT_PAUSE_CHOICES, type AutopilotPauseAt } from './limits';

export interface AutopilotRunFacts {
    title: string;
    /** Whether anything of the story exists yet beyond its idea. */
    isStarted: boolean;
    /** Scenes without text, planned or not. 0 means only the last check is left. */
    scenesLeft: number;
    /** How many of those are in the outline already. */
    plannedScenesLeft: number;
    wordsLeft: number;
    /** The model that plans, and the one that writes the text. */
    planningModel: string;
    writingModel: string;
    pauseAt: AutopilotPauseAt;
}

/** A model id without the service in front of it: "google/gemini-3-pro" is "gemini-3-pro". */
const shortModel = (id: string): string => id.slice(id.lastIndexOf('/') + 1);

/** Close enough to plan by: to the nearest hundred, or thousand from ten thousand up. */
function roundWords(words: number): string {
    const step = words >= 10_000 ? 1000 : 100;
    return (Math.round(words / step) * step).toLocaleString('en-US');
}

export function describeAutopilotRun(facts: AutopilotRunFacts): string {
    const planning = shortModel(facts.planningModel);
    const writing = shortModel(facts.writingModel);
    const models =
        planning === writing ? `with ${writing}` : `with ${planning} for the plan and ${writing} for the text`;
    const words = facts.wordsLeft >= 100 ? `, about ${roundWords(facts.wordsLeft)} words` : '';
    const title = `“${facts.title}”`;
    const work = !facts.isStarted
        ? `Plans and writes ${title}${words}, ${models}.`
        : facts.scenesLeft > 0
          ? `Writes the rest of ${title}: ${facts.scenesLeft} more ${facts.scenesLeft === 1 ? 'scene' : 'scenes'}${words}, ${models}.${facts.plannedScenesLeft > 0 ? ' The scenes you planned are kept.' : ''}`
          : `Every scene of ${title} is written. Checks the whole story and corrects what it finds, ${models}.`;
    const pause = AUTOPILOT_PAUSE_CHOICES.find((choice) => choice.value === facts.pauseAt);
    return pause && facts.pauseAt !== 'never' && facts.scenesLeft > 0
        ? `${work} Pauses ${pause.label.toLowerCase()}.`
        : work;
}
