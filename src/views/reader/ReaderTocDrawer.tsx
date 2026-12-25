/**
 * @module views/reader/ReaderTocDrawer
 * Slide-over contents drawer for ReaderView with chapter search, what is
 * recorded, and buttons to listen from any chapter or scene.
 */

import { useEffect, useRef } from 'react';
import { BookOpen, Check, Headphones, Play, Search, Square, X } from '@/components/icons';
import type { ReaderSettings } from '@/config';
import { chapterHeading } from '@/domain/story';
import type {
    ReaderChapterEntry,
    ReaderPlaySceneAudioFn,
    ReaderPlayStoredOrLiveFn,
    ReaderProgressState,
    ReaderSceneAudioStatusResult,
    ReaderSceneEntry
} from './readerTypes';

const ROW = 'min-h-11 md:min-h-0 py-1.5 md:py-0 flex items-center gap-2 flex-1 min-w-0 text-left';
/** A thumb's width on a phone, as tight as the row on a desktop. */
const LISTEN = 'min-w-11 min-h-11 md:min-w-0 md:min-h-0 flex items-center justify-center md:p-1';

export interface ReaderTocDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    tocSearchQuery: string;
    setTocSearchQuery: (query: string) => void;
    storyChapters: ReaderChapterEntry[];
    flatStoryScenes: ReaderSceneEntry[];
    readerSettings: ReaderSettings;
    visibleScrollChapter: number;
    activeChapterIdx: number;
    readingProgress: ReaderProgressState;
    jumpToReaderChapter: (
        chapterIdx: number,
        initialPage?: number,
        dir?: string,
        isProgrammatic?: boolean
    ) => void;
    jumpToReaderScene: (
        seqIdx: number,
        sceneIdx: number,
        dir?: string,
        isProgrammatic?: boolean
    ) => void;
    getSceneAudioStatus?: (seqIdx: number, sceneIdx: number) => ReaderSceneAudioStatusResult;
    availableSceneAudioMap?: Record<string, unknown>;
    playSceneAudio?: ReaderPlaySceneAudioFn;
    playStoredOrLiveSceneAudio?: ReaderPlayStoredOrLiveFn;
    isAnyAudioPlaying?: boolean;
    stopAllAudioPlayback?: () => void;
}

export function ReaderTocDrawer({
    isOpen,
    onClose,
    tocSearchQuery,
    setTocSearchQuery,
    storyChapters,
    flatStoryScenes,
    readerSettings,
    visibleScrollChapter,
    activeChapterIdx,
    readingProgress,
    jumpToReaderChapter,
    jumpToReaderScene,
    getSceneAudioStatus,
    availableSceneAudioMap = {},
    playSceneAudio,
    playStoredOrLiveSceneAudio,
    isAnyAudioPlaying = false,
    stopAllAudioPlayback
}: ReaderTocDrawerProps) {
    const currentChapter = readerSettings.readingMode === 'scroll' ? visibleScrollChapter : activeChapterIdx;
    const currentRef = useRef<HTMLDivElement>(null);
    // A long book opens its contents where the reader is.
    useEffect(() => {
        if (isOpen) currentRef.current?.scrollIntoView?.({ block: 'center' });
    }, [isOpen]);
    if (!isOpen) return null;

    const playableList = (flatStoryScenes || []).filter((sc) => sc.hasProse);
    const firstPlayable = playableList[0];
    const canListen = Boolean(playSceneAudio || playStoredOrLiveSceneAudio);
    const listenFrom = ({ seqIdx, sceneIdx }: ReaderSceneEntry) => {
        onClose();
        if (playSceneAudio) playSceneAudio(seqIdx, sceneIdx, { autoplay: true, follow: true });
        else playStoredOrLiveSceneAudio?.(seqIdx, sceneIdx, 'story');
    };
    const savedCount = playableList.filter((sc) =>
        getSceneAudioStatus
            ? getSceneAudioStatus(sc.seqIdx, sc.sceneIdx).status === 'ready'
            : Boolean(availableSceneAudioMap?.[`${sc.seqIdx}-${sc.sceneIdx}`])
    ).length;

    return (
        <div className="fixed inset-0 z-50 flex">
            <div
                onClick={onClose}
                className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            />

            <div
                className="relative w-full max-w-sm sm:max-w-md h-full reader-ui-card border-r shadow-2xl flex flex-col z-10 animate-fade-in"
                style={{
                    paddingLeft: 'max(0px, env(safe-area-inset-left, 0px))',
                    paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))'
                }}
            >
                <div className="p-4 pt-[max(1rem,calc(env(safe-area-inset-top,0px)+0.5rem))] border-b flex items-center justify-between reader-ui-border">
                    <div className="flex items-center gap-2">
                        <BookOpen size={16} className="text-gold" />
                        <h2 className="font-serif font-bold text-base">Contents</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 min-w-11 min-h-11 md:min-w-0 md:min-h-0 flex items-center justify-center rounded-lg hover:opacity-70 transition-opacity cursor-pointer"
                        aria-label="Close contents"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="p-3 border-b reader-ui-border">
                    <div className="relative">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                        <input
                            type="text"
                            value={tocSearchQuery}
                            onChange={(e) => setTocSearchQuery(e.target.value)}
                            placeholder="Search chapters…"
                            className="w-full min-h-11 md:min-h-0 bg-wash pl-8 pr-3 py-1.5 rounded-xl text-xs outline-none focus:ring-1 focus:ring-gold"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-4">
                    {canListen && firstPlayable && (
                        <div className="mb-2">
                            <button
                                type="button"
                                onClick={() =>
                                    isAnyAudioPlaying && stopAllAudioPlayback
                                        ? stopAllAudioPlayback()
                                        : listenFrom(firstPlayable)
                                }
                                className="w-full min-h-11 md:min-h-0 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gold-tint border border-gold-edge text-gold-ink font-semibold text-xs shadow-xs hover:border-gold active:scale-98 transition-all cursor-pointer"
                            >
                                {isAnyAudioPlaying ? (
                                    <>
                                        <Square size={11} className="fill-current" />
                                        <span>Stop</span>
                                    </>
                                ) : (
                                    <>
                                        <Play size={13} className="fill-current text-gold-ink ml-0.5" />
                                        <span>Listen from the start</span>
                                        {savedCount > 0 && (
                                            <span className="tabular-nums font-normal">
                                                {savedCount} of {playableList.length} recorded
                                            </span>
                                        )}
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {storyChapters.map((ch) => {
                        const filteredScenes = ch.scenes.filter(
                            (sc) =>
                                !tocSearchQuery ||
                                (sc.scene?.title || '')
                                    .toLowerCase()
                                    .includes(tocSearchQuery.toLowerCase()) ||
                                (ch.title || '')
                                    .toLowerCase()
                                    .includes(tocSearchQuery.toLowerCase())
                        );

                        if (
                            filteredScenes.length === 0 &&
                            tocSearchQuery &&
                            !(ch.title || '').toLowerCase().includes(tocSearchQuery.toLowerCase())
                        ) {
                            return null;
                        }

                        const isCurrentChapter = currentChapter === ch.seqIdx;
                        const chProseScenes = ch.scenes.filter((sc) => sc.hasProse);
                        const chSavedCount = chProseScenes.filter((sc) =>
                            getSceneAudioStatus
                                ? getSceneAudioStatus(ch.seqIdx, sc.sceneIdx).status === 'ready'
                                : Boolean(availableSceneAudioMap?.[`${ch.seqIdx}-${sc.sceneIdx}`])
                        ).length;

                        return (
                            <div key={ch.seqIdx} className="space-y-1">
                                <div
                                    ref={isCurrentChapter ? currentRef : undefined}
                                    className={`w-full px-2.5 md:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                                        isCurrentChapter
                                            ? 'bg-gold-tint text-gold-ink border border-gold-edge'
                                            : 'hover:bg-wash opacity-90'
                                    }`}
                                >
                                    <button
                                        onClick={() => {
                                            onClose();
                                            jumpToReaderChapter(ch.seqIdx, 0);
                                        }}
                                        className={`${ROW} cursor-pointer`}
                                    >
                                        <BookOpen size={13} className="text-gold shrink-0" />
                                        <span className="min-w-0 line-clamp-2 break-words">
                                            {chapterHeading(ch.chapterNumber, ch.title)}
                                        </span>
                                    </button>
                                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                        {chSavedCount > 0 && (
                                            <span
                                                className="text-xs tabular-nums px-1.5 py-0.5 rounded bg-sage-tint text-sage-800 border border-sage-edge"
                                                title={`${chSavedCount} of ${chProseScenes.length} scenes recorded`}
                                            >
                                                {chSavedCount}/{chProseScenes.length}
                                            </span>
                                        )}
                                        {canListen && chProseScenes.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => listenFrom(chProseScenes[0])}
                                                className={`${LISTEN} rounded-md hover:bg-wash-strong text-gold-ink hover:text-gold transition-colors cursor-pointer`}
                                                title={`Listen from Chapter ${ch.chapterNumber}`}
                                            >
                                                <Play size={12} className="fill-current" />
                                            </button>
                                        )}
                                        {ch.totalWords > 0 && (
                                            <span className="text-xs tabular-nums font-normal text-ink-500">
                                                {ch.totalWords.toLocaleString()}w
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-0.5 pl-4">
                                    {ch.scenes.map((sc, scIdx) => {
                                        const sId = sc.sceneKey;
                                        const isCompleted =
                                            sc.hasProse && !!readingProgress.completedScenes?.[sId];
                                        const scAudioStatus = getSceneAudioStatus
                                            ? getSceneAudioStatus(ch.seqIdx, sc.sceneIdx).status
                                            : availableSceneAudioMap?.[`${ch.seqIdx}-${sc.sceneIdx}`]
                                              ? 'ready'
                                              : 'none';
                                        return (
                                            <div
                                                key={scIdx}
                                                className="w-full text-left px-2.5 md:py-1 rounded-lg text-xs flex items-center justify-between hover:bg-wash transition-colors"
                                            >
                                                <button
                                                    type="button"
                                                    disabled={!sc.hasProse}
                                                    onClick={() => {
                                                        onClose();
                                                        jumpToReaderScene(ch.seqIdx, sc.sceneIdx);
                                                    }}
                                                    className={`${ROW} cursor-pointer disabled:cursor-default disabled:opacity-60`}
                                                >
                                                    {isCompleted ? (
                                                        <Check
                                                            size={12}
                                                            className="text-emerald-500 shrink-0"
                                                        />
                                                    ) : sc.hasProse ? (
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                                    ) : (
                                                        <span className="w-1.5 h-1.5 rounded-full bg-mist-300 shrink-0" />
                                                    )}
                                                    <span className="min-w-0 line-clamp-2 break-words">
                                                        {sc.scene?.title || `Scene ${scIdx + 1}`}
                                                    </span>
                                                </button>
                                                <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                                                    {sc.wordCount > 0 && (
                                                        <span className="text-xs tabular-nums text-ink-500">
                                                            {sc.wordCount.toLocaleString()}w
                                                        </span>
                                                    )}
                                                    {canListen && sc.hasProse && (
                                                        <button
                                                            type="button"
                                                            onClick={() => listenFrom(sc)}
                                                            className={`${LISTEN} rounded cursor-pointer`}
                                                            title={
                                                                scAudioStatus === 'ready'
                                                                    ? 'Listen to the recording'
                                                                    : 'Listen from this scene'
                                                            }
                                                        >
                                                            <span
                                                                className={`flex items-center gap-1 px-1.5 py-1 md:py-0.5 rounded transition-colors ${
                                                                    scAudioStatus === 'ready'
                                                                        ? 'bg-sage-tint text-sage-800 border border-sage-edge hover:bg-sage-tint-strong'
                                                                        : 'text-ink-600 hover:text-gold-ink hover:bg-wash-strong'
                                                                }`}
                                                            >
                                                                {scAudioStatus === 'ready' && <Headphones size={12} />}
                                                                <Play size={10} className="fill-current" />
                                                            </span>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
