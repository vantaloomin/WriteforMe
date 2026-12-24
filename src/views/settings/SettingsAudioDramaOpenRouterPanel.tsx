/**
 * @module views/settings/SettingsAudioDramaOpenRouterPanel
 * OpenRouter panel: ElevenLabs v4 multi-voice configuration.
 */

import { Volume2 } from '@/components';
import type { SettingsAudioDramaTabProps } from './settingsTypes';

type SettingsAudioDramaOpenRouterPanelProps = Pick<
    SettingsAudioDramaTabProps,
    | 'openRouterKey'
    | 'audioDramaSettings'
    | 'updateAudioDramaSetting'
>;

export function SettingsAudioDramaOpenRouterPanel({
    openRouterKey,
    audioDramaSettings,
    updateAudioDramaSetting,
}: SettingsAudioDramaOpenRouterPanelProps) {
    return (
                <div className="p-4 sm:p-5 rounded-xl border border-edge-strong bg-inset space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Volume2 size={16} className="text-gold-ink" />
                            <h4 className="text-xs font-bold text-ink-900">
                                OpenRouter ElevenLabs v4 configuration
                            </h4>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-iris-tint border border-iris-edge text-iris-800 font-semibold">
                            Automated 21-Voice Mapping
                        </span>
                    </div>
                    <p className="text-xs text-ink-500">
                        Uses OpenRouter&apos;s speech endpoint running <strong>ElevenLabs v4</strong>. Character voice
                        descriptions are automatically mapped to the 21 ElevenLabs studio voices (George, Sarah, Adam,
                        Alice, Bella, etc.) based on gender, age, and timbre, with inline square bracket emotion tags
                        passed automatically.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-bold text-ink-500 mb-1">
                                OpenRouter dedicated API key (optional)
                            </label>
                            <input
                                type="password"
                                value={audioDramaSettings.openRouterApiKey || ''}
                                onChange={(e) => updateAudioDramaSetting('openRouterApiKey', e.target.value)}
                                placeholder={
                                    openRouterKey ? 'Inheriting master OpenRouter API key' : 'Paste OpenRouter API Key...'
                                }
                                className="w-full bg-surface border border-edge-strong rounded-xl px-3 py-2 text-xs text-ink-800 font-mono outline-none focus:border-gold"
                            />
                            <span className="text-xs text-ink-400 mt-1 block">
                                {openRouterKey
                                    ? 'Using main OpenRouter API key by default.'
                                    : 'Requires an OpenRouter API key.'}
                            </span>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-ink-500 mb-1">
                                Model
                            </label>
                            <input
                                type="text"
                                value={audioDramaSettings.openRouterModel || 'elevenlabs/eleven-v4'}
                                onChange={(e) => updateAudioDramaSetting('openRouterModel', e.target.value)}
                                placeholder="elevenlabs/eleven-v4"
                                className="w-full bg-surface border border-edge-strong rounded-xl px-3 py-2 text-xs text-ink-800 font-mono outline-none focus:border-gold"
                            />
                        </div>
                    </div>
                </div>
    );
}
