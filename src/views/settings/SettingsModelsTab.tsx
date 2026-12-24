/**
 * @module views/settings/SettingsModelsTab
 * Model Options tab (`settingsTab === 'models'`): the AI service and its key, the model, models of
 * their own for some steps, the timeout, and pictures.
 */

import React from 'react';
import { API_TIMEOUT_BOUNDS, DEFAULT_API_TIMEOUT_SEC } from '@/config';
import { hasMissingCloudEmbeddingKey } from '@/domain/memory';
import type { SettingsModelsTabProps } from './settingsTypes';
import { SettingsModelsImageGen } from './SettingsModelsImageGen';
import { SettingsModelsOtherApiKeys } from './SettingsModelsOtherApiKeys';
import { SettingsModelsPrimaryModel } from './SettingsModelsPrimaryModel';
import { SettingsModelsProviderCredentials } from './SettingsModelsProviderCredentials';
import { SettingsModelsRoleRouting } from './SettingsModelsRoleRouting';
import { SettingsReasoning } from './SettingsReasoning';

export const SettingsModelsTab: React.FC<SettingsModelsTabProps> = (props) => {
    const { devProvider, reviewProvider, proseProvider, embeddingProvider, apiTimeout, setApiTimeout } = props;
    const { apiKey, openRouterKey, nanoGptKey } = props;
    const effRevProv = reviewProvider || devProvider || 'gemini';
    const effPrsProv = proseProvider || devProvider || 'gemini';

    /** The Codex and Claude Code bridges share one model picker; this is what differs between them. */
    const cliBridgeFor = (provider: string) =>
        provider === 'claude'
            ? {
                  name: 'Claude Code Bridge',
                  cli: 'Claude Code',
                  model: props.claudeModel,
                  setModel: props.setClaudeModel,
                  models: props.claudeModelsList,
                  status: props.claudeStatus
              }
            : {
                  name: 'Codex Bridge',
                  cli: 'Codex CLI',
                  model: props.codexModel,
                  setModel: props.setCodexModel,
                  models: props.codexModelsList,
                  status: props.codexStatus
              };
    const devBridge = cliBridgeFor(devProvider);
    const revBridge = cliBridgeFor(effRevProv);
    const prsBridge = cliBridgeFor(effPrsProv);
    const hasMissingEmbeddingKey = hasMissingCloudEmbeddingKey(embeddingProvider, {
        apiKey,
        openRouterKey,
        nanoGptKey
    });

    return (
        <div className="bg-surface p-6 md:p-8 rounded-2xl border border-edge space-y-6 shadow-sm animate-fade-in">
            <div className="space-y-4">
                <SettingsModelsProviderCredentials {...props} />
                <SettingsModelsOtherApiKeys {...props} />
            </div>

            <SettingsModelsPrimaryModel {...props} devBridge={devBridge} />

            <SettingsReasoning {...props} />

            <SettingsModelsRoleRouting
                {...props}
                hasMissingEmbeddingKey={hasMissingEmbeddingKey}
                effRevProv={effRevProv}
                effPrsProv={effPrsProv}
                revBridge={revBridge}
                prsBridge={prsBridge}
            />

            {/* API Request Timeout Setting */}
            <div className="pt-5 border-t border-edge-strong space-y-2">
                <label className="block text-xs font-bold text-ink-700 uppercase tracking-wider font-mono">
                    API Request Timeout
                </label>
                <p className="text-xs text-ink-500 mb-2">
                    The maximum time to wait for a model response (or idle gap between streamed tokens/thinking) before cleanly terminating a stalled request.
                </p>
                <div className="flex items-center gap-3">
                    <div className="flex-1">
                        <input
                            type="number"
                            value={apiTimeout}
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
                            className="w-full bg-inset border border-edge-strong rounded-xl px-3.5 py-2 text-xs text-ink-800 focus:border-gold focus:ring-1 focus:ring-gold/30 outline-none transition-colors font-mono"
                            placeholder={String(DEFAULT_API_TIMEOUT_SEC)}
                            min={API_TIMEOUT_BOUNDS.min}
                            max={API_TIMEOUT_BOUNDS.max}
                        />
                    </div>
                    <span className="text-xs text-ink-500 font-semibold font-mono">
                        Seconds (Default: {DEFAULT_API_TIMEOUT_SEC})
                    </span>
                </div>
            </div>

            <SettingsModelsImageGen {...props} />
        </div>
    );
};
