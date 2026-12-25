/**
 * @module views/settings/SettingsPicturesTab
 * Pictures tab (`settingsTab === 'pictures'`): the style of the open story, and the service that
 * draws covers, portraits and scenes.
 */

import React from 'react';
import { ProviderSelect, SettingGroup, SettingRow } from '@/components';
import { DEFAULT_IMAGE_MODELS } from '@/config';
import { SettingsComfy } from './SettingsComfy';
import { SettingsImageModel, type CloudImageProvider } from './SettingsImageModel';
import { SettingsImageStyles } from './SettingsImageStyles';
import type { SettingsPicturesTabProps } from './settingsTypes';

const SERVICE = 'Picture service';
const SERVICES = [
    { id: 'gemini', label: 'Gemini' },
    { id: 'openrouter', label: 'OpenRouter' },
    { id: 'openai', label: 'OpenAI' },
    { id: 'comfyui', label: 'ComfyUI, on this computer' }
];

function PictureKey({
    settings,
    provider
}: {
    settings: SettingsPicturesTabProps;
    provider: CloudImageProvider;
}) {
    const { imageApiKey, setImageApiKey } = settings;
    const name = SERVICES.find(({ id }) => id === provider)?.label;
    const shared =
        provider === 'gemini' ? settings.apiKey : provider === 'openrouter' ? settings.openRouterKey : '';
    const hasShared = Boolean(shared.trim());
    return (
        <label className="block space-y-1.5 text-xs font-bold text-ink-700">
            <span className="block">{name} API key</span>
            <input
                type="password"
                autoComplete="off"
                value={imageApiKey}
                onChange={(e) => setImageApiKey(e.target.value)}
                placeholder={hasShared ? 'Same as in Models' : ''}
                className="w-full min-h-11 md:min-h-[2.25rem] bg-surface border border-edge-strong rounded-lg px-3 text-xs max-md:text-base font-normal font-mono text-ink-900 focus:border-gold outline-none placeholder:font-sans"
            />
            {!hasShared && !imageApiKey.trim() && (
                <span className="block font-normal text-ink-500">No pictures can be made without one</span>
            )}
        </label>
    );
}

export const SettingsPicturesTab: React.FC<SettingsPicturesTabProps> = (props) => {
    const { imageProvider, setImageProvider, setImageModel } = props;
    const isComfy = imageProvider === 'comfyui';
    const provider = imageProvider as CloudImageProvider;

    const pickService = (id: string) => {
        setImageProvider(id);
        if (id === 'comfyui') return;
        const listed = id === 'gemini' ? props.geminiImageModelsList : props.openRouterImageModelsList;
        setImageModel((id !== 'openai' && listed[0]?.id) || DEFAULT_IMAGE_MODELS[id as CloudImageProvider]);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <SettingsImageStyles {...props} />
            <SettingGroup>
                <SettingRow
                    title={SERVICE}
                    below={!isComfy && <PictureKey key={provider} settings={props} provider={provider} />}
                >
                    <ProviderSelect
                        name={SERVICE}
                        value={imageProvider}
                        options={SERVICES}
                        onChange={pickService}
                    />
                </SettingRow>
                {isComfy ? (
                    <SettingsComfy {...props} />
                ) : (
                    <SettingsImageModel key={provider} settings={props} provider={provider} />
                )}
            </SettingGroup>
        </div>
    );
};
