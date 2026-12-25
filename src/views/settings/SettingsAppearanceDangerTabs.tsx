/**
 * @module views/settings/SettingsAppearanceDangerTabs
 * Appearance (`settingsTab === 'appearance'`) and Danger Zone (`settingsTab === 'danger'`) tabs.
 */

import React, { useEffect } from 'react';
import { Download, SegmentedChoice, SizeSlider, StoryResetDropdown, Trash2 } from '@/components';
import {
    INTERFACE_FONTS,
    INTERFACE_FONT_LABEL,
    MOTION_LABEL,
    MOTION_OPTIONS,
    READER_TEXT_SIZE,
    READER_TEXT_SIZE_LABEL,
    UI_SCALE,
    UI_SCALE_LABEL,
    VIEW_LABELS,
    maxUiScaleForWidth
} from '@/config';
import { loadAtkinson, loadOpenDyslexic } from '@/services/fonts';
import { useSettingsStore } from '@/stores';
import { ColorSchemePicker } from './ColorSchemePicker';
import type { SettingsDangerTabProps } from './settingsTypes';

export const SettingsAppearanceTab: React.FC = () => {
    const uiScale = useSettingsStore((s) => s.uiScale);
    const setUiScale = useSettingsStore((s) => s.setUiScale);
    const maxUiScale = maxUiScaleForWidth(window.innerWidth);
    const readerSettings = useSettingsStore((s) => s.readerSettings);
    const updateReaderSetting = useSettingsStore((s) => s.updateReaderSetting);
    const interfaceFont = useSettingsStore((s) => s.interfaceFont);
    const setInterfaceFont = useSettingsStore((s) => s.setInterfaceFont);
    const motion = useSettingsStore((s) => s.motion);
    const setMotion = useSettingsStore((s) => s.setMotion);
    // The names are drawn in their own fonts, so fetch them when the tab opens.
    useEffect(() => {
        void loadAtkinson();
        void loadOpenDyslexic();
    }, []);

    return (
        <div className="bg-surface p-6 md:p-8 rounded-2xl border border-edge space-y-6 shadow-sm animate-fade-in">
            <ColorSchemePicker />

            <div className="pt-6 border-t border-edge-strong grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                <SizeSlider
                    label={UI_SCALE_LABEL}
                    value={Math.min(uiScale, maxUiScale)}
                    range={{ ...UI_SCALE, max: maxUiScale }}
                    format={(v) => `${v}%`}
                    onChange={setUiScale}
                    applyOnRelease
                />
                <SizeSlider
                    label={READER_TEXT_SIZE_LABEL}
                    value={readerSettings.fontSize}
                    range={READER_TEXT_SIZE}
                    format={String}
                    onChange={(v) => updateReaderSetting('fontSize', v)}
                />
                <SegmentedChoice
                    label={INTERFACE_FONT_LABEL}
                    value={interfaceFont}
                    options={INTERFACE_FONTS.map((font) => ({
                        id: font.id,
                        label: font.label,
                        style: font.family ? { fontFamily: font.family } : undefined
                    }))}
                    onChange={setInterfaceFont}
                />
                <SegmentedChoice label={MOTION_LABEL} value={motion} options={MOTION_OPTIONS} onChange={setMotion} />
            </div>
        </div>
    );
};

export const SettingsDangerTab: React.FC<SettingsDangerTabProps> = ({
    story,
    availableSceneAudioMap,
    loading,
    handleExport,
    handleResetStoryStage,
    handleDeleteStory
}) => {
    return (
        <div className="bg-surface p-6 md:p-8 rounded-2xl border border-edge space-y-6 shadow-sm animate-fade-in">
            {/* Danger Zone & Data Export */}
            <div className="space-y-4">
                <label className="block text-xs font-bold text-ink-500 mb-2">
                    Database backup &amp; danger zone
                </label>
                <div className="bg-surface border border-edge rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h4 className="text-sm font-bold text-ink-900 font-serif">
                            Export Complete Database (JSON Backup)
                        </h4>
                        <p className="text-xs text-ink-500 mt-1">
                            Download a full uncompressed JSON backup of your current story, characters, lore,
                            blueprints, prose, and metadata.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleExport}
                        className="px-4 py-2.5 bg-surface hover:bg-wash border border-edge-strong text-ink-800 rounded-xl text-xs font-bold transition-all shadow-2xs active:scale-95 flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto shrink-0 cursor-pointer"
                    >
                        <Download size={14} />
                        Export Database JSON
                    </button>
                </div>
                <div className="bg-surface border border-edge rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h4 className="text-sm font-bold text-ink-900 font-serif">
                            Reset this story
                        </h4>
                        <p className="text-xs text-ink-500 mt-1">{story.title || 'Untitled Story'}</p>
                    </div>
                    <div className="self-start sm:self-auto shrink-0">
                        <StoryResetDropdown
                            story={story}
                            onResetStage={handleResetStoryStage}
                            availableSceneAudioMap={availableSceneAudioMap}
                            disabled={loading}
                            align="right"
                        />
                    </div>
                </div>
                <div className="bg-blush-tint border border-blush-edge rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h4 className="text-sm font-bold text-blush-900 font-serif">
                            Delete all stories
                        </h4>
                        <p className="text-xs text-blush-700 mt-1">
                            Every story on the {VIEW_LABELS.library}, with its pictures and audio. Your settings stay.
                        </p>
                    </div>
                    <button
                        onClick={handleDeleteStory}
                        className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto shrink-0"
                    >
                        <Trash2 size={14} />
                        Delete all stories
                    </button>
                </div>
            </div>
        </div>
    );
};
