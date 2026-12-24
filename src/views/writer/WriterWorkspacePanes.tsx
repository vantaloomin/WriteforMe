/**
 * @module views/writer/WriterWorkspacePanes
 * Workspace panes: Blueprint and Manuscript panes (tabbed or split) plus the pane-only blueprint save and active-state derivations.
 */

import { buildSceneCharacterStates } from '@/domain/continuity/characterStates';
import { getSceneActiveCast, locateScene } from '@/domain/story';
import { useOnLeave } from '@/hooks/useOnLeave';
import { buildDraftFromScene, sceneFieldsFromDraft } from './sceneBlueprintDraft';
import { WriterBlueprintPane } from './WriterBlueprintPane';
import { WriterManuscriptPane } from './WriterManuscriptPane';
import type { WriterActiveCharacterState, WriterBeatRecord, WriterBlueprintPaneProps, WriterCharacterStateFields, WriterSceneRecord, WriterViewProps } from './writerTypes';

type WriterWorkspacePanesProps = Pick<
    WriterViewProps,
    | 'story'
    | 'storyRef'
    | 'setStory'
    | 'isInspectorMode'
    | 'sceneWorkspaceTab'
    | 'isSceneSplitView'
    | 'blueprintActiveTab'
    | 'setBlueprintActiveTab'
    | 'isEditingSceneBlueprint'
    | 'setIsEditingSceneBlueprint'
    | 'sceneBlueprintDraft'
    | 'setSceneBlueprintDraft'
    | 'collapsedBeats'
    | 'toggleBeats'
    | 'expandedBeatAnalysis'
    | 'toggleBeatAnalysis'
    | 'loading'
    | 'loadingImages'
    | 'loadedImages'
    | 'isRunningManualSlopClean'
    | 'writerSlopAudit'
    | 'slopAuditDrawerOpen'
    | 'setSlopAuditDrawerOpen'
    | 'slopAuditFilter'
    | 'setSlopAuditFilter'
    | 'slopAllowlistExpanded'
    | 'setSlopAllowlistExpanded'
    | 'updateSceneBlueprint'
    | 'updateCharacterStateForScene'
    | 'handleAutoGenerateScene'
    | 'handleAddBeat'
    | 'handleBeatChange'
    | 'handleDeleteBeat'
    | 'generateSceneImage'
    | 'generateBeatImage'
    | 'deleteSceneImage'
    | 'deleteBeatImage'
    | 'handleRunManualSlopClean'
    | 'handleRewritePassage'
    | 'handleAddStoryAllowlistItem'
    | 'handleRemoveStoryAllowlistItem'
    | 'openEditModal'
    | 'openCritiqueModal'
    | 'showToast'
> & {
    currentScene: WriterSceneRecord;
    writerBeatKey: string;
    parsedVS: WriterBlueprintPaneProps['parsedVS'];
    allModalityNames: string[];
    enterBlueprintEditMode: WriterBlueprintPaneProps['enterBlueprintEditMode'];
    selectedSequence: number;
    selectedScene: number;
};

export function WriterWorkspacePanes({
    story,
    storyRef,
    setStory,
    isInspectorMode,
    sceneWorkspaceTab,
    isSceneSplitView,
    blueprintActiveTab,
    setBlueprintActiveTab,
    isEditingSceneBlueprint,
    setIsEditingSceneBlueprint,
    sceneBlueprintDraft,
    setSceneBlueprintDraft,
    collapsedBeats,
    toggleBeats,
    expandedBeatAnalysis,
    toggleBeatAnalysis,
    loading,
    loadingImages,
    loadedImages,
    isRunningManualSlopClean,
    writerSlopAudit,
    slopAuditDrawerOpen,
    setSlopAuditDrawerOpen,
    slopAuditFilter,
    setSlopAuditFilter,
    slopAllowlistExpanded,
    setSlopAllowlistExpanded,
    updateSceneBlueprint,
    updateCharacterStateForScene,
    handleAutoGenerateScene,
    handleAddBeat,
    handleBeatChange,
    handleDeleteBeat,
    generateSceneImage,
    generateBeatImage,
    deleteSceneImage,
    deleteBeatImage,
    handleRunManualSlopClean,
    handleRewritePassage,
    handleAddStoryAllowlistItem,
    handleRemoveStoryAllowlistItem,
    openEditModal,
    openCritiqueModal,
    showToast,
    currentScene,
    writerBeatKey,
    parsedVS,
    allModalityNames,
    enterBlueprintEditMode,
    selectedSequence,
    selectedScene,
}: WriterWorkspacePanesProps) {
function parseLooseCharacterList(val: unknown): string[] {
    if (!val) return [];
    if (Array.isArray(val)) {
        return val
            .map((item) => {
                if (typeof item === 'string') return item.trim();
                if (item && typeof item === 'object') {
                    const obj = item as { name?: unknown; character?: unknown };
                    return String(obj.name || obj.character || '');
                }
                return String(item || '');
            })
            .filter(Boolean);
    }
    if (typeof val === 'string') {
        return val
            .split(/[,;\n]+/)
            .map((s) => s.trim().replace(/^-\s*/, ''))
            .filter(Boolean);
    }
    return [];
}
    const handleSaveBlueprintDraft = (sceneIdx = selectedScene) => {
        if (!sceneBlueprintDraft) return;
        updateSceneBlueprint(selectedSequence, sceneIdx, sceneFieldsFromDraft(sceneBlueprintDraft));
        setIsEditingSceneBlueprint(false);
        setSceneBlueprintDraft(null);
        showToast(`Scene ${currentScene.number || `${selectedSequence + 1}.${selectedScene + 1}`} plan saved`, 'success');
    };
    // Another scene or page was opened with the plan still in its editor: keep what was typed.
    useOnLeave(`${story.id}/${selectedSequence}-${selectedScene}`, () => {
        const now = storyRef.current;
        const isChanged =
            JSON.stringify(sceneBlueprintDraft) !== JSON.stringify(buildDraftFromScene(currentScene));
        if (isEditingSceneBlueprint && isChanged && now.id === story.id) {
            handleSaveBlueprintDraft(locateScene(now, selectedSequence, selectedScene, currentScene));
        }
    });

    const activeStates: WriterActiveCharacterState[] = (() => {
        const rawChars = [
            ...parseLooseCharacterList(currentScene.characters_present),
            ...parseLooseCharacterList(currentScene.cast_ids)
        ];
        if (currentScene.pov_character) rawChars.push(currentScene.pov_character);
        const detectedCast = getSceneActiveCast(currentScene, story.cast || []);
        detectedCast.forEach((c) => {
            if (c && c.name) rawChars.push(c.name);
        });
        const sceneBeats = (story.beats?.[writerBeatKey] || []) as WriterBeatRecord[];
        sceneBeats.forEach((b) => {
            if (b.character) rawChars.push(b.character);
            if (b.target_character) rawChars.push(b.target_character);
            if (Array.isArray(b.characters_involved)) rawChars.push(...b.characters_involved);
        });

        return buildSceneCharacterStates<WriterCharacterStateFields>(
            rawChars,
            story.character_states,
            story.cast,
            currentScene.setting
        );
    })();

    return (
        <>
                {/* Workspace Panes (Tabbed on Mobile, Tabbed or Split View on Desktop) */}
                <div className={isSceneSplitView ? 'grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-edge' : 'block'}>
                    <WriterBlueprintPane
                        isVisible={sceneWorkspaceTab === 'blueprint' || isSceneSplitView}
                        selectedSequence={selectedSequence}
                        selectedScene={selectedScene}
                        currentScene={currentScene}
                        activeStates={activeStates}
                        allModalityNames={allModalityNames}
                        parsedVS={parsedVS}
                        blueprintActiveTab={blueprintActiveTab}
                        setBlueprintActiveTab={setBlueprintActiveTab}
                        isEditingSceneBlueprint={isEditingSceneBlueprint}
                        setIsEditingSceneBlueprint={setIsEditingSceneBlueprint}
                        sceneBlueprintDraft={sceneBlueprintDraft}
                        setSceneBlueprintDraft={setSceneBlueprintDraft}
                        enterBlueprintEditMode={enterBlueprintEditMode}
                        handleSaveBlueprintDraft={() => handleSaveBlueprintDraft()}
                        updateSceneBlueprint={updateSceneBlueprint}
                        updateCharacterStateForScene={updateCharacterStateForScene}
                        openEditModal={openEditModal}
                    />
                    <WriterManuscriptPane
                        isVisible={sceneWorkspaceTab === 'manuscript' || isSceneSplitView}
                        writerBeatKey={writerBeatKey}
                        selectedSequence={selectedSequence}
                        selectedScene={selectedScene}
                        story={story}
                        storyRef={storyRef}
                        setStory={setStory}
                        isInspectorMode={isInspectorMode}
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
                    />
                </div>
        </>
    );
}
