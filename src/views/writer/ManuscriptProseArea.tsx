/**
 * @module views/writer/ManuscriptProseArea
 * Manuscript prose area: utility bar, slop audit drawer, scene illustrations, and the scene's text.
 */

import { useRef } from 'react';
import { AlertTriangle, Check, CheckCircle2, Edit3, Highlighter, Image, Loader2 } from '@/components';
import { useKeepsPlace } from '@/hooks';
import { useProseEditor } from '@/hooks/useProseEditor';
import { useSceneChanges } from '@/hooks/useSceneChanges';
import { useSceneWritingStore } from '@/stores';
import { countWords, formatReaderProse, readingMinutes } from '@/utils';
import { ManuscriptReviewDrawer } from './ManuscriptReviewDrawer';
import { PassageSelectionPopover } from './PassageSelectionPopover';
import { ProseEditorBox } from './ProseEditorBox';
import { SceneIllustration } from './SceneIllustration';
import { SceneWithoutText } from './SceneWithoutText';
import { SceneWritingStatus, useIsSceneBeingWritten } from './SceneWritingStatus';
import { SecretLeakBanner } from './SecretLeakBanner';
import type { WriterManuscriptPaneProps, WriterProseRecord } from './writerTypes';

type ManuscriptProseAreaProps = Pick<
    WriterManuscriptPaneProps,
    | 'story'
    | 'writerBeatKey'
    | 'selectedSequence'
    | 'selectedScene'
    | 'setStory'
    | 'storyRef'
    | 'loading'
    | 'loadingImages'
    | 'loadedImages'
    | 'writerSlopAudit'
    | 'slopAuditFilter'
    | 'setSlopAuditDrawerOpen'
    | 'generateSceneImage'
    | 'handleRewritePassage'
    | 'handleAutoGenerateScene'
    | 'deleteSceneImage'
    | 'isRunningManualSlopClean'
    | 'slopAuditDrawerOpen'
    | 'setSlopAuditFilter'
    | 'slopAllowlistExpanded'
    | 'setSlopAllowlistExpanded'
    | 'handleRunManualSlopClean'
    | 'handleAddStoryAllowlistItem'
    | 'handleRemoveStoryAllowlistItem'
    | 'openCritiqueModal'
    | 'showToast'
>;

export function ManuscriptProseArea({
    story,
    writerBeatKey,
    selectedSequence,
    selectedScene,
    setStory,
    storyRef,
    loading,
    loadingImages,
    loadedImages,
    writerSlopAudit,
    slopAuditFilter,
    setSlopAuditDrawerOpen,
    generateSceneImage,
    handleRewritePassage,
    handleAutoGenerateScene,
    deleteSceneImage,
    isRunningManualSlopClean,
    slopAuditDrawerOpen,
    setSlopAuditFilter,
    slopAllowlistExpanded,
    setSlopAllowlistExpanded,
    handleRunManualSlopClean,
    handleAddStoryAllowlistItem,
    handleRemoveStoryAllowlistItem,
    openCritiqueModal,
    showToast,
}: ManuscriptProseAreaProps) {
    const editor = useProseEditor({
        story,
        seqIdx: selectedSequence,
        sceneIdx: selectedScene,
        setStory,
        storyRef,
        showToast
    });
    // The text on screen is about to be replaced, so there is nothing to do to it.
    const isBeingRewritten = useIsSceneBeingWritten(writerBeatKey) && !editor.isEditing;
    const editButtonRef = useRef<HTMLButtonElement | null>(null);
    const rawSceneProse = story.prose?.[writerBeatKey];
    const sceneProseObj: WriterProseRecord | null =
        rawSceneProse && typeof rawSceneProse === 'object'
            ? (rawSceneProse as WriterProseRecord)
            : typeof rawSceneProse === 'string' && rawSceneProse.trim()
              ? { final: rawSceneProse }
              : null;

    const sceneChanges = useSceneChanges(
        (sceneProseObj as { before_edits?: unknown } | null)?.before_edits,
        editor.isEditing ? '' : String(sceneProseObj?.final || sceneProseObj?.draft || '')
    );

    const hasText = Boolean(sceneProseObj?.final || sceneProseObj?.draft || editor.isEditing);
    const { placeRef, notePress } = useKeepsPlace(hasText);

    return (
        <>
                {/* Manuscript Prose Area */}
                <div ref={placeRef} tabIndex={-1} className="w-full min-w-0 outline-none">
                    {sceneProseObj && hasText ? (
                        (() => {
                            const proseText = sceneProseObj.final || sceneProseObj.draft || '';
                            const wordCount = countWords(editor.isEditing ? editor.draft : proseText);
                            const readingTime = readingMinutes(wordCount);

                            const rawHits = Array.isArray(writerSlopAudit?.allHits)
                                ? writerSlopAudit.allHits
                                : [];

                            const hCount = writerSlopAudit?.summary?.hardCount || 0;
                            const cCount = writerSlopAudit?.summary?.closerCount || 0;
                            const fCount = rawHits.filter((h) => h.severity === 'flag').length;
                            const pillClass =
                                hCount > 0 || cCount > 0
                                    ? 'bg-blush-tint border-blush-edge text-blush-700 hover:bg-blush-tint-strong'
                                    : fCount > 0
                                      ? 'bg-surface border-gold/50 text-gold-ink hover:bg-lift'
                                      : 'bg-sage-tint border-sage-edge text-sage-800 hover:opacity-90';
                            const pillLabel =
                                hCount > 0 || cCount > 0
                                    ? `${hCount + cCount} Hard${fCount > 0 ? ` · ${fCount} Flag` : ''}`
                                    : fCount > 0
                                      ? `${fCount} Flag${fCount === 1 ? '' : 's'}`
                                      : 'Slop Clean';

                            return (
                                <div className="relative animate-fade-in min-h-[55vh]">
                                    {/* Clean Manuscript Utility Bar */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2.5 border-b border-edge bg-inset text-xs">
                                        <div className="min-w-0">
                                            <SceneWritingStatus sceneKey={writerBeatKey} text="Rewriting this scene" />
                                            <div className={isBeingRewritten ? 'hidden' : 'flex items-center gap-2.5 font-mono text-[0.6875rem] text-ink-500 whitespace-nowrap'}>
                                                <span className="font-bold text-ink-800">
                                                    {wordCount.toLocaleString()} words
                                                </span>
                                                <span role="status" className="empty:hidden">
                                                    {editor.saveState === 'saved' && 'Saved'}
                                                    {editor.saveState === 'failed' && (
                                                        <span className="font-bold text-rose-600">Not saved</span>
                                                    )}
                                                </span>
                                                {!editor.isEditing && (
                                                    <>
                                                        <span className="hidden sm:inline text-ink-300">·</span>
                                                        <span className="hidden sm:inline">~{readingTime} min read</span>
                                                    </>
                                                )}
                                                {sceneProseObj.final && !editor.isEditing && (
                                                    <span className="hidden md:inline-flex px-2 py-0.2 rounded-full bg-sage-tint border border-sage-edge text-sage-800 text-[0.625rem] font-bold uppercase tracking-wider">
                                                        Final Polish
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className={isBeingRewritten ? 'hidden' : 'flex flex-wrap items-center gap-1.5 shrink-0'}>
                                            {writerSlopAudit && (
                                                <button
                                                    type="button"
                                                    data-testid="writer-slop-badge"
                                                    onClick={() => setSlopAuditDrawerOpen((v) => !v)}
                                                    className={`px-2.5 py-1 min-h-11 md:min-h-0 rounded-lg text-[0.6875rem] font-bold border flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${pillClass}`}
                                                    title="Inspect live AI Slop Audit details & run surgical clean"
                                                >
                                                    {hCount > 0 || cCount > 0 || fCount > 0 ? (
                                                        <AlertTriangle size={12} className="w-3 h-3 shrink-0" />
                                                    ) : (
                                                        <CheckCircle2 size={12} className="w-3 h-3 shrink-0" />
                                                    )}
                                                    <span>{pillLabel}</span>
                                                </button>
                                            )}
                                            {sceneChanges.available && (
                                                <button
                                                    type="button"
                                                    data-testid="writer-changes-toggle"
                                                    aria-pressed={sceneChanges.shown}
                                                    aria-keyshortcuts="E"
                                                    onClick={sceneChanges.toggle}
                                                    className={`px-2.5 py-1 min-h-11 md:min-h-0 rounded-lg text-[0.6875rem] font-bold border flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${sceneChanges.shown ? 'bg-btn border-transparent text-btn-ink' : 'bg-surface hover:bg-lift border-edge-strong hover:border-gold/50 text-ink-800'}`}
                                                    title="Show changes (E)"
                                                >
                                                    <Highlighter
                                                        size={12}
                                                        className={`w-3 h-3 shrink-0 ${sceneChanges.shown ? '' : 'text-gold-ink'}`}
                                                    />
                                                    <span>Changes</span>
                                                </button>
                                            )}
                                            <button
                                                ref={editButtonRef}
                                                type="button"
                                                onClick={() => (editor.isEditing ? editor.close() : editor.open(proseText))}
                                                className={`px-2.5 py-1 min-h-11 md:min-h-0 rounded-lg text-[0.6875rem] font-bold border flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${editor.isEditing ? 'bg-btn hover:bg-btn-hover border-transparent text-btn-ink' : 'bg-surface hover:bg-lift border-edge-strong hover:border-gold/50 text-ink-800'}`}
                                            >
                                                {editor.isEditing ? (
                                                    <Check size={12} className="w-3 h-3 shrink-0" />
                                                ) : (
                                                    <Edit3 size={12} className="w-3 h-3 text-gold-ink shrink-0" />
                                                )}
                                                <span>{editor.isEditing ? 'Done' : 'Edit'}</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => generateSceneImage(selectedSequence, selectedScene)}
                                                disabled={Boolean(loadingImages[`scene_${writerBeatKey}`] || loading)}
                                                className="px-2.5 py-1 min-h-11 md:min-h-0 rounded-lg text-[0.6875rem] font-bold bg-surface hover:bg-lift border border-edge-strong hover:border-gold/50 text-ink-800 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-45 whitespace-nowrap"
                                                title={
                                                    loadedImages[`scene_${writerBeatKey}`]
                                                        ? 'Regenerate Scene Illustration'
                                                        : 'Generate Scene Illustration'
                                                }
                                            >
                                                {loadingImages[`scene_${writerBeatKey}`] ? (
                                                    <Loader2
                                                        size={12}
                                                        className="w-3 h-3 animate-spin text-gold-ink shrink-0"
                                                    />
                                                ) : (
                                                    <Image size={12} className="w-3 h-3 text-ink-500 shrink-0" />
                                                )}
                                                <span>Art</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Inline Scene Slop Audit Drawer */}
                                    <ManuscriptReviewDrawer
                                        selectedSequence={selectedSequence}
                                        selectedScene={selectedScene}
                                        story={story}
                                        isRunningManualSlopClean={isRunningManualSlopClean}
                                        writerSlopAudit={writerSlopAudit}
                                        slopAuditDrawerOpen={slopAuditDrawerOpen}
                                        setSlopAuditDrawerOpen={setSlopAuditDrawerOpen}
                                        slopAuditFilter={slopAuditFilter}
                                        setSlopAuditFilter={setSlopAuditFilter}
                                        slopAllowlistExpanded={slopAllowlistExpanded}
                                        setSlopAllowlistExpanded={setSlopAllowlistExpanded}
                                        handleRunManualSlopClean={handleRunManualSlopClean}
                                        handleAddStoryAllowlistItem={handleAddStoryAllowlistItem}
                                        handleRemoveStoryAllowlistItem={handleRemoveStoryAllowlistItem}
                                    />

                                    <div className="p-5 sm:p-8">
                                        <SecretLeakBanner
                                            story={story}
                                            proseEntry={sceneProseObj as Record<string, unknown>}
                                            proseText={proseText}
                                            writerBeatKey={writerBeatKey}
                                            selectedSequence={selectedSequence}
                                            selectedScene={selectedScene}
                                            storyRef={storyRef}
                                            setStory={setStory}
                                            // In the open editor a passage is rewritten in the box itself.
                                            handleRewritePassage={editor.isEditing ? undefined : handleRewritePassage}
                                            onSaveProse={(text) => editor.replace(text, proseText)}
                                            showToast={showToast}
                                        />
                                        {sceneProseObj.failed && (
                                            <button
                                                onClick={() =>
                                                    openCritiqueModal('Scene', String(sceneProseObj.critique || ''))
                                                }
                                                className="mb-6 text-xs bg-blush-tint border border-blush-edge text-blush-700 hover:bg-blush-tint-strong px-3 py-1 rounded-full font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                                title="View Reviewer Critique"
                                            >
                                                <AlertTriangle size={12} /> Review Validation Warning: View Objections
                                            </button>
                                        )}

                                        <SceneIllustration
                                            src={loadedImages[`scene_${writerBeatKey}`]}
                                            isDrawing={Boolean(loadingImages[`scene_${writerBeatKey}`])}
                                            isBusy={loading}
                                            onDraw={() => generateSceneImage(selectedSequence, selectedScene)}
                                            onDelete={() => deleteSceneImage(selectedSequence, selectedScene)}
                                        />

                                        {editor.isEditing ? (
                                            <ProseEditorBox
                                                editor={editor}
                                                onDone={() => {
                                                    editor.close();
                                                    editButtonRef.current?.focus();
                                                }}
                                                selectedSequence={selectedSequence}
                                                selectedScene={selectedScene}
                                                handleRewritePassage={handleRewritePassage}
                                                loading={loading}
                                            />
                                        ) : (
                                            <PassageSelectionPopover
                                                seqIdx={selectedSequence}
                                                sceneIdx={selectedScene}
                                                text={proseText}
                                                html={formatReaderProse(proseText)}
                                                onSave={(text) => editor.replace(text)}
                                                onRewrite={handleRewritePassage}
                                                rewriteDisabled={loading}
                                                changes={sceneChanges.spans}
                                                onDoubleClick={() => editor.open(proseText)}
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })()
                    ) : (
                        <SceneWithoutText
                            sceneKey={writerBeatKey}
                            isBusy={loading}
                            onWrite={() =>
                                handleAutoGenerateScene(selectedSequence, selectedScene, { forceFullRewrite: false })
                            }
                            onKeepDraft={(text) => {
                                notePress();
                                editor.replace(text);
                                useSceneWritingStore.getState().clearLeftDraft();
                            }}
                        />
                    )}
                </div>
        </>
    );
}
