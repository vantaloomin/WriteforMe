/**
 * @module views/settings/SettingsModelsTab
 * Models tab (`settingsTab === 'models'`): the AI service with its key and model, how long it may
 * think, models of their own for some steps, and the keys of services that no step uses.
 */

import React, { useState } from 'react';
import { ChevronDown, PROVIDER_TABS, ProviderSelect, SettingGroup, SettingRow } from '@/components';
import { API_TIMEOUT_BOUNDS, DEFAULT_API_TIMEOUT_SEC, MODEL_TIMEOUT_LABEL } from '@/config';
import { pickMainService } from '@/hooks';
import { getDefaultModelForProvider } from '@/services/llm';
import { isLocalProvider, type ProviderId } from '@/types';
import { SettingsModelPicker } from './SettingsModelPicker';
import { SettingsServiceAccess } from './SettingsServiceAccess';
import { SettingsStepModel } from './SettingsStepModel';
import { SettingsStorySearch } from './SettingsStorySearch';
import { SettingsThinking } from './SettingsThinking';
import type { SettingsModelsTabProps } from './settingsTypes';

const SERVICE = 'AI service';

/** Each service keeps the model it was last on, so coming back to it finds it again. */
function rememberModel(props: SettingsModelsTabProps, service: ProviderId, model: string): void {
    const remember: Record<ProviderId, (model: string) => void> = {
        gemini: props.setGeminiModel,
        openrouter: props.setOpenRouterModel,
        nanogpt: props.setNanoGptModel,
        anthropic: props.setAnthropicModel,
        koboldcpp: props.setKoboldModel,
        basalt: props.setBasaltModel,
        codex: props.setCodexModel,
        claude: props.setClaudeModel
    };
    remember[service]?.(model);
}

function OtherServices({ settings, used }: { settings: SettingsModelsTabProps; used: ReadonlySet<string> }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div>
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setIsOpen(!isOpen)}
                className="w-full min-h-[3.25rem] flex items-center justify-between gap-2 text-left text-sm font-semibold text-ink-900 cursor-pointer"
            >
                Keys and addresses of other services
                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`text-ink-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>
            {isOpen && (
                <div className="pb-5 space-y-4">
                    {PROVIDER_TABS.filter(({ id }) => !used.has(id)).map(({ id }) => (
                        <SettingsServiceAccess key={id} {...settings} service={id} isIdle />
                    ))}
                </div>
            )}
        </div>
    );
}

export const SettingsModelsTab: React.FC<SettingsModelsTabProps> = (props) => {
    const { devProvider, devModel, apiTimeout, setApiTimeout } = props;
    // Every service is asked for its key once, under the first row that uses it.
    const services = [
        devProvider,
        props.proseProvider || devProvider,
        props.reviewProvider || devProvider,
        props.embeddingProvider
    ];
    const isFirstUse = (row: number) => services.indexOf(services[row]) === row;
    const mainModel =
        devModel || getDefaultModelForProvider(devProvider, { ...props, apiProvider: devProvider });

    return (
        <div className="space-y-8 animate-fade-in">
            <SettingGroup>
                <SettingRow
                    title={SERVICE}
                    below={<SettingsServiceAccess {...props} service={devProvider} saysWhereKept />}
                >
                    <ProviderSelect
                        name={SERVICE}
                        value={devProvider}
                        options={PROVIDER_TABS}
                        onChange={(id) => pickMainService(props, id)}
                    />
                </SettingRow>
                <div className="py-4">
                    <SettingsModelPicker
                        settings={props}
                        service={devProvider}
                        name="Model"
                        model={devModel}
                        modelWhenEmpty={mainModel}
                        onSelect={(model) => {
                            props.setDevModel(model);
                            rememberModel(props, devProvider as ProviderId, model);
                        }}
                        search={{
                            query: props.modelSearchQuery,
                            setQuery: props.setModelSearchQuery,
                            isSearching: props.isSearchingModels,
                            results: props.searchResults,
                            isOpen: props.isModelDropdownOpen,
                            setIsOpen: props.setIsModelDropdownOpen
                        }}
                    />
                </div>
                <SettingsThinking {...props} />
                <SettingRow
                    title={MODEL_TIMEOUT_LABEL}
                    help={
                        isLocalProvider(devProvider)
                            ? 'For cloud services. One on this computer always gets 15 minutes.'
                            : 'After this the call is stopped and tried again.'
                    }
                >
                    <label className="flex items-center gap-2 text-xs text-ink-700">
                        <input
                            type="number"
                            aria-label={`${MODEL_TIMEOUT_LABEL}, in seconds`}
                            value={apiTimeout}
                            min={API_TIMEOUT_BOUNDS.min}
                            max={API_TIMEOUT_BOUNDS.max}
                            onChange={(e) =>
                                setApiTimeout(
                                    Math.max(
                                        API_TIMEOUT_BOUNDS.min,
                                        Math.min(
                                            API_TIMEOUT_BOUNDS.max,
                                            parseInt(e.target.value, 10) || DEFAULT_API_TIMEOUT_SEC
                                        )
                                    )
                                )
                            }
                            className="w-20 min-h-11 md:min-h-[2.25rem] bg-surface border border-edge-strong rounded-lg text-center text-xs tabular-nums text-ink-900 focus:border-gold outline-none"
                        />
                        seconds
                    </label>
                </SettingRow>
            </SettingGroup>

            <SettingGroup>
                <SettingsStepModel
                    settings={props}
                    title="Model for scenes and characters"
                    service={props.proseProvider}
                    setService={props.setProseProvider}
                    model={props.proseModel}
                    setModel={props.setProseModel}
                    modelInUse={props.getEffectiveModelConfig('prose').model}
                    asksForAccess={isFirstUse(1)}
                    search={{
                        query: props.proseModelSearchQuery,
                        setQuery: props.setProseModelSearchQuery,
                        isSearching: props.isSearchingProseModels,
                        results: props.proseSearchResults,
                        isOpen: props.isProseModelDropdownOpen,
                        setIsOpen: props.setIsProseModelDropdownOpen
                    }}
                />
                <SettingsStepModel
                    settings={props}
                    title="Model for checks and memory"
                    help="Reads every step, edits what it finds, and notes what happened in each scene."
                    service={props.reviewProvider}
                    setService={props.setReviewProvider}
                    model={props.reviewModel}
                    setModel={props.setReviewModel}
                    modelInUse={props.getEffectiveModelConfig('review').model}
                    asksForAccess={isFirstUse(2)}
                    search={{
                        query: props.reviewModelSearchQuery,
                        setQuery: props.setReviewModelSearchQuery,
                        isSearching: props.isSearchingReviewModels,
                        results: props.reviewSearchResults,
                        isOpen: props.isReviewModelDropdownOpen,
                        setIsOpen: props.setIsReviewModelDropdownOpen
                    }}
                />
                <SettingsStorySearch settings={props} asksForAccess={isFirstUse(3)} />
            </SettingGroup>

            <SettingGroup>
                <OtherServices settings={props} used={new Set(services)} />
            </SettingGroup>
        </div>
    );
};
