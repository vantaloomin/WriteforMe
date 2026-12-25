/**
 * @module views/settings/SettingsAudioTab
 * Audio (`settingsTab === 'audio_drama'`): the voices, how a recording is put together, and the
 * cast of the open story. The voice of the device is one for everyone, so it has no cast to show.
 */

import { FIRST_AUDIO_CPP_TIER, tierOf } from '@/config';
import { hasStoryStarted } from '@/domain/lifecycle';
import { tierOnThisDevice, tierWithAudioCpp, useAudioCppStatus } from '@/hooks';
import { SettingsAudioCpp } from './SettingsAudioCpp';
import { SettingsRecording } from './SettingsRecording';
import { SettingsStoryVoices } from './SettingsStoryVoices';
import { SettingsVoiceChoice } from './SettingsVoiceChoice';
import type { SettingsAudioTabProps } from './settingsTypes';

export function SettingsAudioTab(props: SettingsAudioTabProps) {
    const { audioDramaSettings, updateAudioDramaSetting, story } = props;
    const url = audioDramaSettings.studioBridgeUrl;
    const tier = tierOf(audioDramaSettings.backend);
    const needsAudioCpp = tier >= FIRST_AUDIO_CPP_TIER || audioDramaSettings.backgroundMusic;
    // Voices that did not answer are given up on until the address is set, so it is set anew.
    const audioCpp = useAudioCppStatus(url, needsAudioCpp, () =>
        updateAudioDramaSetting('studioBridgeUrl', url)
    );
    const reads = tierOnThisDevice(audioCpp.health ? tierWithAudioCpp(tier, audioCpp.health) : tier);
    return (
        <div className="space-y-8 animate-fade-in">
            <SettingsVoiceChoice {...props} audioCpp={audioCpp} reads={reads} />
            <SettingsRecording {...props} audioCpp={audioCpp} />
            {reads > 0 && hasStoryStarted(story) && <SettingsStoryVoices {...props} reads={reads} />}
            {needsAudioCpp && <SettingsAudioCpp {...props} />}
        </div>
    );
}
