/**
 * @module views/settings/SettingsModelsProviderCredentials
 * The main AI service and what it needs: a key for a cloud service, an address for a local one.
 */

import { PROVIDER_TABS, ProviderSelect, ServiceKeyField } from '@/components';
import { DEFAULT_SERVICE_URLS, DEFAULT_TOKEN_LIMITS } from '@/config';
import { pickMainService, serviceKeys } from '@/hooks';
import { isKeyedService } from '@/services/llm';
import { CLI_BRIDGE_DEFAULT_URLS } from '@/types';
import { SettingsLocalServiceBox } from './SettingsLocalServiceBox';
import type { SettingsModelsTabProps } from './settingsTypes';

type SettingsModelsProviderCredentialsProps = Pick<
    SettingsModelsTabProps,
    | 'devProvider'
    | 'setDevProvider'
    | 'setApiProvider'
    | 'setDevModel'
    | 'apiKey'
    | 'setApiKey'
    | 'openRouterKey'
    | 'setOpenRouterKey'
    | 'openRouterMaxTokens'
    | 'setOpenRouterMaxTokens'
    | 'nanoGptKey'
    | 'setNanoGptKey'
    | 'anthropicKey'
    | 'setAnthropicKey'
    | 'koboldUrl'
    | 'setKoboldUrl'
    | 'setKoboldModel'
    | 'codexUrl'
    | 'setCodexUrl'
    | 'codexStatus'
    | 'codexEmbeddingStatus'
    | 'refreshCodexModels'
    | 'claudeUrl'
    | 'setClaudeUrl'
    | 'claudeStatus'
    | 'refreshClaudeModels'
    | 'basaltUrl'
    | 'setBasaltUrl'
    | 'basaltStatus'
    | 'refreshBasaltModels'
>;

/** "Online" and the model, or what is wrong. */
const answerOf = (status: SettingsModelsTabProps['codexStatus']): string =>
    status.online ? ['Online', status.model].filter(Boolean).join(', ') : status.error || 'Checking…';

export function SettingsModelsProviderCredentials(props: SettingsModelsProviderCredentialsProps) {
    const { devProvider, openRouterMaxTokens, codexEmbeddingStatus } = props;
    const code = 'text-ink-700 font-semibold tabular-nums';
    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-ink-900 font-serif tracking-tight">AI service</h3>
                <ProviderSelect
                    name="AI service"
                    value={devProvider}
                    options={PROVIDER_TABS}
                    onChange={(id) => pickMainService(props, id)}
                />
            </div>

            <div className="p-4 bg-inset border border-edge-strong rounded-xl space-y-3 shadow-2xs">
                {isKeyedService(devProvider) && (
                    <ServiceKeyField
                        key={devProvider}
                        service={devProvider}
                        value={serviceKeys(props)[devProvider].value}
                        onChange={serviceKeys(props)[devProvider].set}
                        saysWhereKept
                    />
                )}

                {devProvider === 'openrouter' && (
                    <div className="pt-3 border-t border-edge-strong flex flex-wrap items-center justify-between gap-3">
                        <label htmlFor="openrouter-max-tokens" className="text-xs font-bold text-ink-700">
                            Longest answer
                        </label>
                        <select
                            id="openrouter-max-tokens"
                            value={openRouterMaxTokens || DEFAULT_TOKEN_LIMITS.openRouterMaxTokens}
                            onChange={(e) => props.setOpenRouterMaxTokens(parseInt(e.target.value, 10))}
                            className="w-full sm:w-64 min-h-11 md:min-h-0 bg-surface border border-edge-strong rounded-lg px-2.5 py-1.5 text-xs max-md:text-base text-ink-800 outline-none focus:border-gold transition-colors"
                        >
                            <option value={32768}>32,768 tokens</option>
                            <option value={65536}>65,536 tokens (recommended)</option>
                            <option value={98304}>98,304 tokens</option>
                            <option value={131072}>131,072 tokens</option>
                        </select>
                    </div>
                )}

                {devProvider === 'koboldcpp' && (
                    <SettingsLocalServiceBox
                        label="KoboldCPP address"
                        url={props.koboldUrl}
                        setUrl={props.setKoboldUrl}
                        defaultUrl={DEFAULT_SERVICE_URLS.koboldcpp}
                    >
                        KoboldCPP must be running on this computer.
                    </SettingsLocalServiceBox>
                )}

                {devProvider === 'basalt' && (
                    <SettingsLocalServiceBox
                        label="Basalt address"
                        url={props.basaltUrl}
                        setUrl={props.setBasaltUrl}
                        defaultUrl={DEFAULT_SERVICE_URLS.basalt}
                        status={answerOf(props.basaltStatus)}
                        onRefresh={props.refreshBasaltModels}
                    >
                        Any local server that speaks the OpenAI format works: Basalt, Ollama, LM Studio, llama.cpp.
                    </SettingsLocalServiceBox>
                )}

                {devProvider === 'codex' && (
                    <SettingsLocalServiceBox
                        label="Codex bridge address"
                        url={props.codexUrl}
                        setUrl={props.setCodexUrl}
                        defaultUrl={CLI_BRIDGE_DEFAULT_URLS.codex}
                        status={
                            answerOf(props.codexStatus) +
                            (codexEmbeddingStatus?.available === true
                                ? `. Local embeddings ready (${(codexEmbeddingStatus.model || 'Xenova/bge-small-en-v1.5').split('/').pop()})`
                                : codexEmbeddingStatus?.available === false
                                  ? '. Local embeddings need npm install first'
                                  : '')
                        }
                        onRefresh={props.refreshCodexModels}
                    >
                        Run <code className={code}>npm run codex-bridge</code> in the project folder first. Uses your
                        Codex login.
                    </SettingsLocalServiceBox>
                )}

                {devProvider === 'claude' && (
                    <SettingsLocalServiceBox
                        label="Claude Code bridge address"
                        url={props.claudeUrl}
                        setUrl={props.setClaudeUrl}
                        defaultUrl={CLI_BRIDGE_DEFAULT_URLS.claude}
                        status={
                            props.claudeStatus.online ? 'Online, signed in' : props.claudeStatus.error || 'Checking…'
                        }
                        onRefresh={props.refreshClaudeModels}
                    >
                        Run <code className={code}>npm run claude-bridge</code> in the project folder first. Usage
                        counts against your Claude plan.
                    </SettingsLocalServiceBox>
                )}
            </div>
        </>
    );
}
