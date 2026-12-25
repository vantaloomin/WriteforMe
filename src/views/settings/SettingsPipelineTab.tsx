/**
 * @module views/settings/SettingsPipelineTab
 * Pipeline Settings tab (`settingsTab === 'pipeline'`): MCP bridge, pipeline verification passes,
 * narrative pacing lenses & custom mode library, and AI Slop & Naming Audit.
 */

import React from 'react';
import { Switch } from '@/components';
import { DEFAULT_SLOP_CONFIG } from '@/domain/slop';
import { SettingsAutopilotLimits } from './SettingsAutopilotLimits';
import { SettingsFeatureOptions } from './SettingsFeatureOptions';
import { SettingsPipelineCustomModes } from './SettingsPipelineCustomModes';
import { SettingsPipelineMcpBridge } from './SettingsPipelineMcpBridge';
import { SettingsPipelineReviewAgents } from './SettingsPipelineReviewAgents';
import { SettingsPipelineSlopCore } from './SettingsPipelineSlopCore';
import { SettingsPipelineSlopGroups } from './SettingsPipelineSlopGroups';
import type { SlopSeverity } from '@/types';
import type { SettingsPipelineTabProps } from './settingsTypes';

export const SettingsPipelineTab: React.FC<SettingsPipelineTabProps> = ({
    enableMcpBridge,
    setEnableMcpBridge,
    isMcpConnected,
    setMcpRetryTrigger,
    enableReview,
    setEnableReview,
    enableStylePolish,
    setEnableStylePolish,
    enableEditorialHarnessAutopilot,
    setEnableEditorialHarnessAutopilot,
    enableNarrativeLenses,
    setEnableNarrativeLenses,
    customModes,
    editingModeId,
    newModeId,
    setNewModeId,
    newModeContext,
    setNewModeContext,
    newModeIcon,
    newModePrompt,
    setNewModePrompt,
    setIsIconPickerOpen,
    handleStartEditCustomMode,
    handleDeleteCustomMode,
    handleSaveCustomMode,
    handleCancelEditCustomMode,
    slopConfig,
    setSlopConfig,
    bannedPhrases,
    slopSearchQuery,
    setSlopSearchQuery,
    expandedSlopGroups,
    setExpandedSlopGroups,
    expandedSlopCategories,
    setExpandedSlopCategories,
    newBannedPhraseInput,
    setNewBannedPhraseInput,
    newCategoryItemInputs,
    setNewCategoryItemInputs,
    handleSetSlopCategorySeverity,
    handleAddBannedPhrase,
    handleAddSlopCategoryItem,
    handleRemoveSlopCategoryItem,
    handleImportSlopJson,
    handleExportSlopJson,
    handleResetSlopConfig,
    requestConfirm,
    showToast
}) => {
    const setEmDashMode = (mode: 'off' | 'density' | 'strict') => {
        const mappedSev: SlopSeverity = mode === 'off' ? 'off' : mode === 'strict' ? 'hard' : 'flag';
        setSlopConfig((prev) => ({
            ...(prev || DEFAULT_SLOP_CONFIG),
            emDashMode: mode,
            categorySeverities: { ...(prev?.categorySeverities || {}), em_dash: mappedSev }
        }));
    };

    return (
        <div className="bg-surface p-6 md:p-8 rounded-2xl border border-edge space-y-6 shadow-sm animate-fade-in">
            {/* Antigravity MCP Bridge Toggle */}
            <SettingsPipelineMcpBridge
                enableMcpBridge={enableMcpBridge}
                setEnableMcpBridge={setEnableMcpBridge}
                isMcpConnected={isMcpConnected}
                setMcpRetryTrigger={setMcpRetryTrigger}
            />

            {/* Pipeline Review Agents: Off / Flag / Auto-Fix */}
            <SettingsPipelineReviewAgents
                enableReview={enableReview}
                setEnableReview={setEnableReview}
            />

            <div className="flex items-center justify-between p-4 bg-inset border border-edge-strong rounded-xl">
                <div className="space-y-0.5 pr-4">
                    <span className="text-xs font-bold text-ink-900">Second pass on each scene</span>
                    <p className="text-xs text-ink-500">Smooths rhythm and adds sensory detail. Every scene takes longer and costs more.</p>
                </div>
                <Switch checked={enableStylePolish} onChange={setEnableStylePolish} name="Second pass on each scene" />
            </div>

            <SettingsFeatureOptions />

            <SettingsAutopilotLimits />

            <div className="flex items-center justify-between p-4 bg-inset border border-edge-strong rounded-xl">
                <div className="space-y-0.5 pr-4">
                    <span className="text-xs font-bold text-ink-900">Polish the finished story on Autopilot</span>
                    <p className="text-xs text-ink-500">Edits the text. Paid when Polish uses the AI model.</p>
                </div>
                <Switch checked={enableEditorialHarnessAutopilot} onChange={setEnableEditorialHarnessAutopilot} name="Polish the finished story on Autopilot" />
            </div>

            {/* Custom Narrative Modes Section */}
            <SettingsPipelineCustomModes
                enableNarrativeLenses={enableNarrativeLenses}
                setEnableNarrativeLenses={setEnableNarrativeLenses}
                customModes={customModes}
                editingModeId={editingModeId}
                newModeId={newModeId}
                setNewModeId={setNewModeId}
                newModeContext={newModeContext}
                setNewModeContext={setNewModeContext}
                newModeIcon={newModeIcon}
                newModePrompt={newModePrompt}
                setNewModePrompt={setNewModePrompt}
                setIsIconPickerOpen={setIsIconPickerOpen}
                handleStartEditCustomMode={handleStartEditCustomMode}
                handleDeleteCustomMode={handleDeleteCustomMode}
                handleSaveCustomMode={handleSaveCustomMode}
                handleCancelEditCustomMode={handleCancelEditCustomMode}
                showToast={showToast}
            />

            {/* AI Slop & Naming Audit Manager (2D) */}
            <div className="pt-6 border-t border-edge-strong space-y-4" data-testid="slop-settings-manager">
                {/* Header: name and file actions on one row, the explanation underneath at full width */}
                <SettingsPipelineSlopCore
                    slopConfig={slopConfig}
                    setSlopConfig={setSlopConfig}
                    slopSearchQuery={slopSearchQuery}
                    setSlopSearchQuery={setSlopSearchQuery}
                    handleImportSlopJson={handleImportSlopJson}
                    handleExportSlopJson={handleExportSlopJson}
                    handleResetSlopConfig={handleResetSlopConfig}
                    requestConfirm={requestConfirm}
                    bannedPhrases={bannedPhrases}
                    setEmDashMode={setEmDashMode}
                />

                {/* Grouped Category Accordions */}
                <SettingsPipelineSlopGroups
                    expandedSlopGroups={expandedSlopGroups}
                    setExpandedSlopGroups={setExpandedSlopGroups}
                    expandedSlopCategories={expandedSlopCategories}
                    setExpandedSlopCategories={setExpandedSlopCategories}
                    newBannedPhraseInput={newBannedPhraseInput}
                    setNewBannedPhraseInput={setNewBannedPhraseInput}
                    newCategoryItemInputs={newCategoryItemInputs}
                    setNewCategoryItemInputs={setNewCategoryItemInputs}
                    handleAddBannedPhrase={handleAddBannedPhrase}
                    handleAddSlopCategoryItem={handleAddSlopCategoryItem}
                    handleRemoveSlopCategoryItem={handleRemoveSlopCategoryItem}
                    bannedPhrases={bannedPhrases}
                    slopConfig={slopConfig}
                    slopSearchQuery={slopSearchQuery}
                    handleSetSlopCategorySeverity={handleSetSlopCategorySeverity}
                    setEmDashMode={setEmDashMode}
                />
            </div>
        </div>
    );
};
