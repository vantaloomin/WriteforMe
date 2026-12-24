/**
 * @module views/settings/SettingsAudioDramaBrowserPanel
 * Browser Kokoro-82M ensemble panel.
 */

import { Cpu } from '@/components';
import type { SettingsAudioDramaTabProps } from './settingsTypes';

type SettingsAudioDramaBrowserPanelProps = Pick<
    SettingsAudioDramaTabProps,
    | 'ttsActiveDevice'
>;

export function SettingsAudioDramaBrowserPanel({
    ttsActiveDevice,
}: SettingsAudioDramaBrowserPanelProps) {
    return (
                <div className="p-4 sm:p-5 rounded-xl border border-edge-strong bg-inset space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Cpu size={16} className="text-gold-ink" />
                            <h4 className="text-xs font-bold text-ink-900">
                                In-browser neural ensemble (Kokoro-82M)
                            </h4>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-mist-100 border border-edge-strong text-ink-700 font-semibold">
                            Offline &amp; Free
                        </span>
                    </div>
                    <p className="text-xs text-ink-500">
                        Runs client-side in your browser using Kokoro-82M with WebAssembly / WebGPU acceleration. The
                        cast is automatically distributed across the Kokoro voice ensemble (Heart, Nicole, Sarah, Sky,
                        Adam, Michael, George, Lewis, Emma, Isabella). No API keys or server setup needed.
                    </p>
                    <div className="text-xs tabular-nums text-ink-600 bg-surface p-2.5 rounded-lg border border-edge">
                        Device acceleration:{' '}
                        <span className="text-gold-ink font-bold">
                            {ttsActiveDevice || 'Auto-Detect (WebGPU / WASM)'}
                        </span>
                    </div>
                </div>
    );
}
