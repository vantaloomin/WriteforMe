/**
 * @module views/settings/SettingsModelsOtherApiKeys
 * Keys and addresses of the services that are not the main one, folded until they are wanted.
 */

import { useEffect } from 'react';
import { ChevronDown, ServiceKeyField } from '@/components';
import { DEFAULT_SERVICE_URLS } from '@/config';
import { serviceKeys } from '@/hooks';
import type { KeyedService } from '@/services/llm';
import { servicesMissingKey } from '@/pipeline/modelAccess';
import { CLI_BRIDGE_DEFAULT_URLS } from '@/types';
import { SettingsLocalServiceBox } from './SettingsLocalServiceBox';
import type { SettingsModelsTabProps } from './settingsTypes';

type SettingsModelsOtherApiKeysProps = Pick<
    SettingsModelsTabProps,
    | 'devProvider'
    | 'apiKey'
    | 'setApiKey'
    | 'openRouterKey'
    | 'setOpenRouterKey'
    | 'nanoGptKey'
    | 'setNanoGptKey'
    | 'anthropicKey'
    | 'setAnthropicKey'
    | 'koboldUrl'
    | 'setKoboldUrl'
    | 'basaltUrl'
    | 'setBasaltUrl'
    | 'codexUrl'
    | 'setCodexUrl'
    | 'claudeUrl'
    | 'setClaudeUrl'
    | 'showOtherApiKeys'
    | 'setShowOtherApiKeys'
>;

export function SettingsModelsOtherApiKeys(props: SettingsModelsOtherApiKeysProps) {
    const { devProvider, showOtherApiKeys, setShowOtherApiKeys } = props;
    // A service that a step uses and has no key: show its field instead of making the author look.
    useEffect(() => {
        if (servicesMissingKey().some((service) => service !== devProvider)) setShowOtherApiKeys(true);
    }, []);

    const keys = Object.entries(serviceKeys(props)) as Array<[KeyedService, { value: string; set: (key: string) => void }]>;
    const addresses = [
        { id: 'koboldcpp', label: 'KoboldCPP address', url: props.koboldUrl, setUrl: props.setKoboldUrl, defaultUrl: DEFAULT_SERVICE_URLS.koboldcpp },
        { id: 'basalt', label: 'Basalt address', url: props.basaltUrl, setUrl: props.setBasaltUrl, defaultUrl: DEFAULT_SERVICE_URLS.basalt },
        { id: 'codex', label: 'Codex bridge address', url: props.codexUrl, setUrl: props.setCodexUrl, defaultUrl: CLI_BRIDGE_DEFAULT_URLS.codex },
        { id: 'claude', label: 'Claude Code bridge address', url: props.claudeUrl, setUrl: props.setClaudeUrl, defaultUrl: CLI_BRIDGE_DEFAULT_URLS.claude }
    ];

    return (
        <div>
            <button
                type="button"
                aria-expanded={showOtherApiKeys}
                onClick={() => setShowOtherApiKeys((prev) => !prev)}
                className="min-h-11 md:min-h-0 text-xs text-ink-600 hover:text-ink-900 flex items-center gap-1.5 font-medium py-1 cursor-pointer transition-colors"
            >
                <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${showOtherApiKeys ? 'rotate-180' : ''}`}
                />
                Other services
            </button>

            {showOtherApiKeys && (
                <div className="mt-3 p-4 space-y-4 bg-inset border border-edge-strong rounded-xl animate-fade-in">
                    {keys.map(
                        ([service, key]) =>
                            service !== devProvider && (
                                <ServiceKeyField
                                    key={service}
                                    service={service}
                                    value={key.value}
                                    onChange={key.set}
                                />
                            )
                    )}
                    {addresses.map(
                        ({ id, ...address }) =>
                            id !== devProvider && <SettingsLocalServiceBox key={id} {...address} />
                    )}
                </div>
            )}
        </div>
    );
}
