/**
 * @module views/relationships/RelationshipDetails
 * One character's view of another: the feeling, what is left unsaid, the trust between them and
 * how it came to be so.
 */

import { ArrowRight, EditButton } from '@/components';
import { trustOutOfTen, type RelationshipPair } from '@/domain/story';
import type { Relationship } from '@/types';

export interface RelationshipDetailsProps {
    pair: RelationshipPair;
    relationship: Relationship;
    onEdit: () => void;
    onClearHistory: () => void;
}

export function RelationshipDetails({
    pair,
    relationship,
    onEdit,
    onClearHistory
}: RelationshipDetailsProps) {
    const history = relationship.history || [];
    const trust = trustOutOfTen(relationship);
    return (
        <section
            aria-label={`How ${pair.from} sees ${pair.to}`}
            className="bg-surface border border-edge rounded-2xl shadow-sm p-6 space-y-5"
        >
            <div className="space-y-2">
                <h3 className="text-sm font-bold font-serif text-ink-900 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{pair.from}</span>
                    <ArrowRight size={13} className="text-ink-400" />
                    <span>{pair.to}</span>
                    <EditButton
                        title="feeling"
                        about={`${pair.from} about ${pair.to}`}
                        onSave={onEdit}
                        className="ml-auto max-md:w-11 max-md:h-11 max-md:-my-3 max-md:-mr-3"
                    />
                </h3>
                <p className="text-lg font-serif italic text-ink-800 leading-snug break-words">
                    {relationship.current}
                </p>
            </div>

            {(relationship.hidden_tension || trust !== null) && (
                <dl className="text-sm space-y-3 border-t border-edge pt-4">
                    {relationship.hidden_tension && (
                        <div>
                            <dt className="text-xs font-semibold text-ink-500">Unspoken</dt>
                            <dd className="text-ink-700 leading-relaxed break-words">
                                {relationship.hidden_tension}
                            </dd>
                        </div>
                    )}
                    {trust !== null && (
                        <div>
                            <dt className="text-xs font-semibold text-ink-500">Trust</dt>
                            <dd className="text-ink-700 tabular-nums">{trust} out of 10</dd>
                        </div>
                    )}
                </dl>
            )}

            {history.length > 0 && (
                <div className="border-t border-edge pt-4 space-y-4">
                    <h4 className="text-xs font-semibold text-ink-500">How it got here</h4>
                    <ol className="border-l border-edge-strong pl-4 space-y-4">
                        {history.map((step, index) => (
                            <li key={index} className="text-sm space-y-0.5">
                                {step.chapter && <div className="text-xs text-ink-500">{step.chapter}</div>}
                                <div className="text-ink-700 leading-relaxed break-words">
                                    {step.change || step.feeling}
                                </div>
                            </li>
                        ))}
                    </ol>
                    <button
                        type="button"
                        onClick={onClearHistory}
                        className="text-xs font-semibold text-ink-500 hover:text-blush-700 min-h-11 md:min-h-0"
                    >
                        Clear history
                    </button>
                </div>
            )}
        </section>
    );
}
