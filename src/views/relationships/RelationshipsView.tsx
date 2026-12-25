/**
 * @module views/relationships/RelationshipsView
 * How each character sees the others: a grid or a list to choose a pair from, and that pair's
 * feeling, tension, trust and history beside it.
 */

import { useRef } from 'react';
import { VIEW_LABELS } from '@/config';
import {
    pairToShow,
    withFeeling,
    withoutHistory,
    relationshipKey,
    type RelationshipPair
} from '@/domain/story';
import { EditorialSubNav, Plus, Share2, Users, type EditorialSubNavProps } from '@/components';
import { RelationshipDetails } from './RelationshipDetails';
import { RelationshipMatrix } from './RelationshipMatrix';
import type { RelationshipsViewProps } from './relationshipsTypes';

const FEELING_PLACEHOLDER = 'e.g. Grudging respect';

export function RelationshipsView({
    view,
    setView,
    story,
    setStory,
    isInspectorMode,
    selectedSequence,
    selectedScene,
    loadedImages,
    matrixView,
    setMatrixView,
    matrixScroll,
    matrixScrollRef,
    measureMatrixScroll,
    selectedPair,
    setSelectedPair,
    openFormModal,
    requestConfirm,
    showToast
}: RelationshipsViewProps) {
    const detailsRef = useRef<HTMLDivElement>(null);
    const cast = story.cast || [];
    const relationships = story.relationships || {};
    const shown = pairToShow(cast, relationships, selectedPair);

    const saveFeeling = (pair: RelationshipPair, feeling: string) => {
        setStory((prev) => ({ ...prev, relationships: withFeeling(prev.relationships, pair, feeling) }));
        setSelectedPair(pair);
    };

    const editPair = (pair: RelationshipPair) =>
        openFormModal({
            title: `How ${pair.from} sees ${pair.to}`,
            fields: [
                {
                    key: 'feeling',
                    label: 'Feeling',
                    defaultValue: relationships[relationshipKey(pair)]?.current || '',
                    placeholder: FEELING_PLACEHOLDER,
                    type: 'text',
                    required: true
                }
            ],
            onSubmit: (data) => {
                const feeling = (data.feeling || '').trim();
                if (feeling) saveFeeling(pair, feeling);
            }
        });

    const addRelationship = () => {
        const names = cast.map((member) => member.name);
        openFormModal({
            title: 'Add a relationship',
            fields: [
                { key: 'from', label: 'Who', type: 'select', defaultValue: names[0], options: names },
                { key: 'to', label: 'About whom', type: 'select', defaultValue: names[1], options: names },
                {
                    key: 'feeling',
                    label: 'Feeling',
                    placeholder: FEELING_PLACEHOLDER,
                    type: 'text',
                    required: true
                }
            ],
            onSubmit: ({ from, to, feeling = '' }) => {
                if (!from || !to || !feeling.trim()) return;
                if (from === to) {
                    showToast('Choose two different characters.', 'warning');
                    return;
                }
                saveFeeling({ from, to }, feeling.trim());
            }
        });
    };

    const pick = (pair: RelationshipPair) => {
        if (!relationships[relationshipKey(pair)]?.current) {
            editPair(pair);
            return;
        }
        setSelectedPair(pair);
        // On a phone the pair opens below the whole list, out of sight of the row that was tapped.
        detailsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    };

    const clearHistory = (pair: RelationshipPair) =>
        requestConfirm({
            title: 'Clear the history?',
            message: `The steps that led ${pair.from} to feel this way about ${pair.to} are removed. The feeling itself stays.`,
            confirmLabel: 'Clear history',
            danger: true,
            onConfirm: () =>
                setStory((prev) => ({ ...prev, relationships: withoutHistory(prev.relationships, pair) }))
        });

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-24">
            <EditorialSubNav
                activeView={view}
                onSelectView={setView}
                story={story as EditorialSubNavProps['story']}
                isInspectorMode={isInspectorMode}
                selectedSequence={selectedSequence}
                selectedScene={selectedScene}
            />
            <div className="bg-surface p-6 sm:p-7 rounded-2xl border border-edge shadow-sm flex flex-wrap justify-between items-center gap-4">
                <h2 className="text-2xl font-bold font-serif text-ink-900 flex items-center gap-2.5 tracking-tight">
                    <Share2 className="text-gold-ink" size={22} /> {VIEW_LABELS.relationships}
                </h2>
                {cast.length >= 2 && (
                    <button
                        type="button"
                        onClick={addRelationship}
                        className="text-xs bg-surface hover:bg-wash text-ink-700 border border-edge-strong font-semibold px-4 py-2.5 min-h-11 md:min-h-0 rounded-xl flex items-center gap-1.5 transition-colors"
                    >
                        <Plus size={14} /> Add relationship
                    </button>
                )}
            </div>

            {cast.length < 2 ? (
                <div className="text-center py-16 bg-surface border border-edge rounded-2xl max-w-2xl mx-auto space-y-4 shadow-sm p-8">
                    <Users size={32} className="mx-auto text-ink-400" />
                    <h3 className="font-bold font-serif text-lg text-ink-900">
                        A relationship takes two characters
                    </h3>
                    <button
                        type="button"
                        onClick={() => setView('cast')}
                        className="text-xs bg-btn hover:bg-btn-hover text-btn-ink font-semibold px-4 py-2.5 min-h-11 md:min-h-0 rounded-xl transition-colors"
                    >
                        Open {VIEW_LABELS.cast}
                    </button>
                </div>
            ) : (
                <div className="grid lg:grid-cols-3 gap-6 items-start">
                    <RelationshipMatrix
                        story={story}
                        cast={cast}
                        relationships={relationships}
                        portraits={loadedImages.portraits}
                        shown={shown}
                        onPick={pick}
                        matrixView={matrixView}
                        setMatrixView={setMatrixView}
                        matrixScroll={matrixScroll}
                        matrixScrollRef={matrixScrollRef}
                        measureMatrixScroll={measureMatrixScroll}
                        showToast={showToast}
                    />
                    {shown && (
                        <div ref={detailsRef} className="min-w-0 scroll-mt-4">
                            <RelationshipDetails
                                pair={shown}
                                relationship={relationships[relationshipKey(shown)] || {}}
                                onEdit={() => editPair(shown)}
                                onClearHistory={() => clearHistory(shown)}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
