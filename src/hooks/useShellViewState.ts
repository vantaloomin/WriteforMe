/**
 * @module hooks/useShellViewState
 * Small pieces of view state the shell hands to more than one view.
 */

import { useEffect, useRef, useState } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { STORAGE_KEYS } from '@/config';
import { safeLocalStorageSet } from '@/utils';

type Setter<T> = Dispatch<SetStateAction<T>>;

export const NARRATIVE_LENSES_STORAGE_KEY = STORAGE_KEYS.enableNarrativeLensesV2;
/** Older builds read this key; it is still written so a downgrade keeps the preference. */
export const NARRATIVE_LENSES_LEGACY_STORAGE_KEY = STORAGE_KEYS.enableNarrativeLenses;

/**
 * Master toggle for Narrative Lenses. On by default, so narrative styles shape scene drafting
 * unless the user turned them off.
 */
export function useNarrativeLensesToggle(): [boolean, Setter<boolean>] {
    const [enabled, setEnabled] = useState(() => {
        const stored = localStorage.getItem(NARRATIVE_LENSES_STORAGE_KEY);
        return stored !== null ? stored === 'true' : true;
    });
    useEffect(() => {
        safeLocalStorageSet(NARRATIVE_LENSES_STORAGE_KEY, enabled);
        safeLocalStorageSet(NARRATIVE_LENSES_LEGACY_STORAGE_KEY, enabled);
    }, [enabled]);
    return [enabled, setEnabled];
}

export interface UseAudioFollowStateResult {
    /** Whether the reader keeps scrolling to the line being spoken. */
    isFollowingAudio: boolean;
    setIsFollowingAudio: Setter<boolean>;
    isFollowingAudioRef: MutableRefObject<boolean>;
    /** Bumped to ask the reader to jump back to the spoken line. */
    returnToAudioNonce: number;
    setReturnToAudioNonce: Setter<number>;
}

export function useAudioFollowState(): UseAudioFollowStateResult {
    const [isFollowingAudio, setIsFollowingAudio] = useState(true);
    const isFollowingAudioRef = useRef(true);
    const [returnToAudioNonce, setReturnToAudioNonce] = useState(0);
    return { isFollowingAudio, setIsFollowingAudio, isFollowingAudioRef, returnToAudioNonce, setReturnToAudioNonce };
}
