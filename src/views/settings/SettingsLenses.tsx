/**
 * @module views/settings/SettingsLenses
 * Lenses: whether scenes are written through one, and the author's own beside the built-in ones.
 * The form is open while a lens is added or edited.
 */

import { useState } from 'react';
import { ChevronDown, Edit3, Icon, Plus, SettingGroup, SettingRow, Switch } from '@/components';
import { AVAILABLE_ICONS, lensLabel } from '@/config';
import type { SettingsPipelineTabProps } from './settingsTypes';

const LENSES = 'Lenses';
const FIELD =
    'w-full bg-surface border border-edge-strong rounded-xl px-3 py-2 min-h-11 md:min-h-0 text-sm text-ink-900 focus:border-gold outline-none transition-colors';
const BUTTON =
    'min-h-11 md:min-h-[2.375rem] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer';
const PLAIN = `${BUTTON} bg-surface hover:bg-lift border border-edge-strong text-ink-800`;

type SettingsLensesProps = Pick<
    SettingsPipelineTabProps,
    | 'enableNarrativeLenses'
    | 'setEnableNarrativeLenses'
    | 'customModes'
    | 'editingModeId'
    | 'newModeId'
    | 'setNewModeId'
    | 'newModeContext'
    | 'setNewModeContext'
    | 'newModeIcon'
    | 'newModePrompt'
    | 'setNewModePrompt'
    | 'setIsIconPickerOpen'
    | 'handleStartEditCustomMode'
    | 'handleDeleteCustomMode'
    | 'handleSaveCustomMode'
    | 'handleCancelEditCustomMode'
>;

function LensForm(props: SettingsLensesProps & { onClose: () => void }) {
    const { editingModeId, newModeIcon, onClose } = props;
    const cancel = () => {
        props.handleCancelEditCustomMode();
        onClose();
    };
    const save = () => {
        if (props.handleSaveCustomMode()) onClose();
    };
    return (
        <div className="py-5 space-y-4">
            <label className="block space-y-1 text-xs font-bold text-ink-700">
                Name
                <input
                    type="text"
                    autoFocus
                    value={props.newModeId}
                    onChange={(e) => props.setNewModeId(e.target.value)}
                    className={`${FIELD} font-normal`}
                    placeholder="Dark cyberpunk"
                />
            </label>
            <label className="block space-y-1 text-xs font-bold text-ink-700">
                When to use it
                <input
                    type="text"
                    value={props.newModeContext}
                    onChange={(e) => props.setNewModeContext(e.target.value)}
                    className={`${FIELD} font-normal`}
                    placeholder="Scenes in the lower city, at night"
                />
            </label>
            <label className="block space-y-1 text-xs font-bold text-ink-700">
                How scenes are written in it
                <textarea
                    value={props.newModePrompt}
                    onChange={(e) => props.setNewModePrompt(e.target.value)}
                    rows={4}
                    className={`${FIELD} font-normal leading-relaxed`}
                    placeholder="Stay close to machines, oily rain and implants. Short sentences with hard sounds."
                />
            </label>
            <button
                type="button"
                onClick={() => props.setIsIconPickerOpen(true)}
                aria-label="Icon"
                className={`${PLAIN} font-semibold`}
            >
                <Icon name={newModeIcon} className="w-4 h-4 text-gold-ink" />
                {AVAILABLE_ICONS.find((icon) => icon.value === newModeIcon)?.label || newModeIcon}
                <ChevronDown size={14} aria-hidden="true" className="text-ink-500" />
            </button>
            <div className="flex flex-wrap items-center gap-2">
                {editingModeId && (
                    <button
                        type="button"
                        onClick={() => props.handleDeleteCustomMode(editingModeId)}
                        className={`${BUTTON} text-blush-700 hover:bg-blush-tint -ml-2`}
                    >
                        Delete
                    </button>
                )}
                <button type="button" onClick={cancel} className={`${PLAIN} ml-auto`}>
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={save}
                    className={`${BUTTON} bg-btn hover:bg-btn-hover text-btn-ink shadow-sm`}
                >
                    {editingModeId ? 'Save' : 'Add lens'}
                </button>
            </div>
        </div>
    );
}

export function SettingsLenses(props: SettingsLensesProps) {
    const { enableNarrativeLenses, setEnableNarrativeLenses, customModes, editingModeId } = props;
    const [isAdding, setIsAdding] = useState(false);
    const form = <LensForm {...props} onClose={() => setIsAdding(false)} />;
    return (
        <SettingGroup title={LENSES}>
            <SettingRow
                title="Write each scene through a lens"
                help={
                    enableNarrativeLenses
                        ? 'The plan of a scene picks one, such as romance or suspense, and it can be changed there.'
                        : 'Scenes are written in the style of the story alone.'
                }
            >
                <Switch checked={enableNarrativeLenses} onChange={setEnableNarrativeLenses} name={LENSES} />
            </SettingRow>
            {Object.values(customModes).map((mode) =>
                mode.id === editingModeId ? (
                    <div key={mode.id}>{form}</div>
                ) : (
                    <button
                        key={mode.id}
                        type="button"
                        onClick={() => {
                            setIsAdding(false);
                            props.handleStartEditCustomMode(mode);
                        }}
                        title={`Edit ${lensLabel(mode.id)}`}
                        className="group w-full py-4 text-left flex items-start gap-3 cursor-pointer"
                    >
                        <Icon name={mode.icon || 'tag'} className="mt-0.5 w-4 h-4 text-gold-ink shrink-0" />
                        <span className="flex-1 min-w-0">
                            <span className="block text-sm font-semibold text-ink-900">
                                {lensLabel(mode.id)}
                            </span>
                            <span className="block text-[0.8125rem] text-ink-500">{mode.context}</span>
                        </span>
                        <Edit3
                            size={14}
                            aria-hidden="true"
                            className="mt-1 shrink-0 text-ink-400 group-hover:text-gold-ink"
                        />
                    </button>
                )
            )}
            {isAdding && !editingModeId ? (
                form
            ) : (
                <div className="py-3">
                    <button
                        type="button"
                        onClick={() => {
                            props.handleCancelEditCustomMode();
                            setIsAdding(true);
                        }}
                        className={PLAIN}
                    >
                        <Plus size={14} aria-hidden="true" /> New lens
                    </button>
                </div>
            )}
        </SettingGroup>
    );
}
