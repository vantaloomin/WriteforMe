/**
 * @module views/writer/WriterView
 * Scene Studio view (`view === 'writer'`): Director Card, 6-cell Bento Metadata Grid,
 * and Unified Scene Workspace (Blueprint | Manuscript | Split View).
 */

import React from 'react';
import { EditorialSubNav } from '@/components';
import { STRUCTURAL_MODALITIES } from '@/config';
import { parseValueShiftInput } from '@/domain/story';
import { buildDraftFromScene, extractCleanNames } from './sceneBlueprintDraft';
import type { SceneBlueprintDraft, WriterProseRecord, WriterSceneRecord, WriterViewProps } from './writerTypes';
import { WriterSceneStepper } from './WriterSceneStepper';
import { WriterSceneActions } from './WriterSceneActions';
import { WriterSceneBento } from './WriterSceneBento';
import { WriterWorkspaceBar } from './WriterWorkspaceBar';
import { WriterWorkspacePanes } from './WriterWorkspacePanes';

export const WriterView: React.FC<WriterViewProps> = ({
    view,
    setView,
    story,
    storyRef,
    setStory,
    isInspectorMode,
    selectedSequence,
    selectedScene,
    setSelectedScene,
    activeSceneDropdown,
    setActiveSceneDropdown,
    sceneWorkspaceTab,
    setSceneWorkspaceTab,
    isSceneSplitView,
    setIsSceneSplitView,
    setIsBlueprintCollapsed,
    blueprintActiveTab,
    setBlueprintActiveTab,
    isEditingSceneBlueprint,
    setIsEditingSceneBlueprint,
    sceneBlueprintDraft,
    setSceneBlueprintDraft,
    allNarrativeModes,
    enableNarrativeLenses,
    setEnableNarrativeLenses,
    collapsedBeats,
    toggleBeats,
    expandedBeatAnalysis,
    toggleBeatAnalysis,
    loading,
    loadingImages,
    loadedImages,
    isExportingSceneAudio,
    isRegeneratingSceneAudio,
    isDirectingVoices,
    isAnyAudioPlaying,
    isRunningEditorialHarness,
    isRunningManualSlopClean,
    writerSlopAudit,
    slopAuditDrawerOpen,
    setSlopAuditDrawerOpen,
    slopAuditFilter,
    setSlopAuditFilter,
    slopAllowlistExpanded,
    setSlopAllowlistExpanded,
    getSceneAudioStatus,
    updateSceneBlueprint,
    updateCharacterStateForScene,
    handleAutoGenerateScene,
    handleCascadeSceneToProse,
    handleDismissStaleProse,
    handleDownloadSceneAudio,
    handleRegenerateSceneAudio,
    handleDirectSceneVoices,
    handleRearchiveSceneMemory,
    handleAddBeat,
    handleBeatChange,
    handleDeleteBeat,
    generateSceneImage,
    generateBeatImage,
    deleteSceneImage,
    deleteBeatImage,
    copyFullScene,
    enterReaderMode,
    playSceneAudio,
    stopAllAudioPlayback,
    runAutonomousEditorialHarness,
    setEditorialScopeSceneId,
    handleRunManualSlopClean,
    handleRewritePassage,
    handleAddStoryAllowlistItem,
    handleRemoveStoryAllowlistItem,
    openEditModal,
    openCritiqueModal,
    showToast
}) => {
    if (view !== 'writer' || selectedSequence === null || selectedScene === null) {
        return null;
    }

    const writerSceneKey = `${selectedSequence}`;
    const writerBeatKey = `${selectedSequence}-${selectedScene}`;
    const seqScenes = (story.scenes?.[writerSceneKey] || []) as WriterSceneRecord[];
    const currentScene = seqScenes[selectedScene];
    if (!currentScene) return null;

    const currentProseRaw = story.prose?.[writerBeatKey];
    const currentProseObj: WriterProseRecord | null =
        currentProseRaw && typeof currentProseRaw === 'object'
            ? (currentProseRaw as WriterProseRecord)
            : null;
    const hasSceneProse = Boolean(
        currentProseRaw &&
            ((currentProseObj &&
                (currentProseObj.final || currentProseObj.draft || currentProseObj.prose)) ||
                (typeof currentProseRaw === 'string' && currentProseRaw.trim()))
    );
    const parsedVS = parseValueShiftInput(currentScene.value_shift);
    const allModalityNames = Object.values(STRUCTURAL_MODALITIES || {}).map((m) => m.name);

    const presentCharList = extractCleanNames(currentScene.characters_present);
    const enterBlueprintEditMode = (
        targetTab: string | null = null,
        mutateDraft: ((base: SceneBlueprintDraft) => SceneBlueprintDraft) | null = null
    ) => {
        const baseDraft =
            isEditingSceneBlueprint && sceneBlueprintDraft
                ? sceneBlueprintDraft
                : buildDraftFromScene(currentScene);
        const nextDraft = mutateDraft ? mutateDraft(baseDraft) : baseDraft;
        setSceneBlueprintDraft(nextDraft);
        setIsEditingSceneBlueprint(true);
        setIsBlueprintCollapsed(false);
        setSceneWorkspaceTab('blueprint');
        if (targetTab) setBlueprintActiveTab(targetTab);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-4 animate-fade-in pb-32">
            <EditorialSubNav
                activeView={view}
                onSelectView={setView}
                story={story}
                isInspectorMode={isInspectorMode}
                selectedSequence={selectedSequence}
                selectedScene={selectedScene}
            />

            {/* 1. Director Card: Inline Seq/Scene + Stepper, Title + 3 Square Action Tiles, Symmetrical 6-Cell Bento Grid */}
            <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-edge shadow-sm">
                <WriterSceneStepper
                    setView={setView}
                    setSelectedScene={setSelectedScene}
                    story={story}
                    seqScenes={seqScenes}
                    currentScene={currentScene}
                    selectedSequence={selectedSequence}
                    selectedScene={selectedScene}
                />
                <WriterSceneActions
                    setView={setView}
                    story={story}
                    activeSceneDropdown={activeSceneDropdown}
                    setActiveSceneDropdown={setActiveSceneDropdown}
                    loading={loading}
                    loadingImages={loadingImages}
                    loadedImages={loadedImages}
                    isExportingSceneAudio={isExportingSceneAudio}
                    isRegeneratingSceneAudio={isRegeneratingSceneAudio}
                    isDirectingVoices={isDirectingVoices}
                    isAnyAudioPlaying={isAnyAudioPlaying}
                    isRunningEditorialHarness={isRunningEditorialHarness}
                    getSceneAudioStatus={getSceneAudioStatus}
                    updateSceneBlueprint={updateSceneBlueprint}
                    handleAutoGenerateScene={handleAutoGenerateScene}
                    handleDownloadSceneAudio={handleDownloadSceneAudio}
                    handleRegenerateSceneAudio={handleRegenerateSceneAudio}
                    handleDirectSceneVoices={handleDirectSceneVoices}
                    handleRearchiveSceneMemory={handleRearchiveSceneMemory}
                    generateSceneImage={generateSceneImage}
                    copyFullScene={copyFullScene}
                    enterReaderMode={enterReaderMode}
                    playSceneAudio={playSceneAudio}
                    stopAllAudioPlayback={stopAllAudioPlayback}
                    runAutonomousEditorialHarness={runAutonomousEditorialHarness}
                    setEditorialScopeSceneId={setEditorialScopeSceneId}
                    currentScene={currentScene}
                    writerBeatKey={writerBeatKey}
                    hasSceneProse={hasSceneProse}
                    selectedSequence={selectedSequence}
                    selectedScene={selectedScene}
                />
                <WriterSceneBento
                    story={story}
                    allNarrativeModes={allNarrativeModes}
                    enableNarrativeLenses={enableNarrativeLenses}
                    setEnableNarrativeLenses={setEnableNarrativeLenses}
                    updateSceneBlueprint={updateSceneBlueprint}
                    openEditModal={openEditModal}
                    showToast={showToast}
                    currentScene={currentScene}
                    presentCharList={presentCharList}
                    selectedSequence={selectedSequence}
                    selectedScene={selectedScene}
                />
            </div>

            {/* 2. Unified Scene Workspace Card (Blueprint | Manuscript | Desktop Split View + Integrated Stale Bar) */}
            {/* Clipped, not hidden: `overflow-hidden` would make this the scroll box and stop the
                full editor's rewrite bar from sticking to the foot of the window. */}
            <div className="bg-surface rounded-2xl border border-edge shadow-sm overflow-clip">
                <WriterWorkspaceBar
                    setActiveSceneDropdown={setActiveSceneDropdown}
                    sceneWorkspaceTab={sceneWorkspaceTab}
                    setSceneWorkspaceTab={setSceneWorkspaceTab}
                    isSceneSplitView={isSceneSplitView}
                    setIsSceneSplitView={setIsSceneSplitView}
                    loading={loading}
                    handleAutoGenerateScene={handleAutoGenerateScene}
                    handleCascadeSceneToProse={handleCascadeSceneToProse}
                    handleDismissStaleProse={handleDismissStaleProse}
                    hasSceneProse={hasSceneProse}
                    currentProseObj={currentProseObj}
                    currentProseRaw={currentProseRaw}
                    selectedSequence={selectedSequence}
                    selectedScene={selectedScene}
                />
                <WriterWorkspacePanes
                    story={story}
                    storyRef={storyRef}
                    setStory={setStory}
                    isInspectorMode={isInspectorMode}
                    sceneWorkspaceTab={sceneWorkspaceTab}
                    isSceneSplitView={isSceneSplitView}
                    blueprintActiveTab={blueprintActiveTab}
                    setBlueprintActiveTab={setBlueprintActiveTab}
                    isEditingSceneBlueprint={isEditingSceneBlueprint}
                    setIsEditingSceneBlueprint={setIsEditingSceneBlueprint}
                    sceneBlueprintDraft={sceneBlueprintDraft}
                    setSceneBlueprintDraft={setSceneBlueprintDraft}
                    collapsedBeats={collapsedBeats}
                    toggleBeats={toggleBeats}
                    expandedBeatAnalysis={expandedBeatAnalysis}
                    toggleBeatAnalysis={toggleBeatAnalysis}
                    loading={loading}
                    loadingImages={loadingImages}
                    loadedImages={loadedImages}
                    isRunningManualSlopClean={isRunningManualSlopClean}
                    writerSlopAudit={writerSlopAudit}
                    slopAuditDrawerOpen={slopAuditDrawerOpen}
                    setSlopAuditDrawerOpen={setSlopAuditDrawerOpen}
                    slopAuditFilter={slopAuditFilter}
                    setSlopAuditFilter={setSlopAuditFilter}
                    slopAllowlistExpanded={slopAllowlistExpanded}
                    setSlopAllowlistExpanded={setSlopAllowlistExpanded}
                    updateSceneBlueprint={updateSceneBlueprint}
                    updateCharacterStateForScene={updateCharacterStateForScene}
                    handleAutoGenerateScene={handleAutoGenerateScene}
                    handleAddBeat={handleAddBeat}
                    handleBeatChange={handleBeatChange}
                    handleDeleteBeat={handleDeleteBeat}
                    generateSceneImage={generateSceneImage}
                    generateBeatImage={generateBeatImage}
                    deleteSceneImage={deleteSceneImage}
                    deleteBeatImage={deleteBeatImage}
                    handleRunManualSlopClean={handleRunManualSlopClean}
                    handleRewritePassage={handleRewritePassage}
                    handleAddStoryAllowlistItem={handleAddStoryAllowlistItem}
                    handleRemoveStoryAllowlistItem={handleRemoveStoryAllowlistItem}
                    openEditModal={openEditModal}
                    openCritiqueModal={openCritiqueModal}
                    showToast={showToast}
                    currentScene={currentScene}
                    writerBeatKey={writerBeatKey}
                    parsedVS={parsedVS}
                    allModalityNames={allModalityNames}
                    enterBlueprintEditMode={enterBlueprintEditMode}
                    selectedSequence={selectedSequence}
                    selectedScene={selectedScene}
                />
            </div>
        </div>
    );
};
