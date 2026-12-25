/**
 * @module views/relationships/RelationshipList
 * The grid as a list, one group per character, for narrow screens and long feelings.
 */

import { relationshipKey } from '@/domain/story';
import { RelationshipFace } from './RelationshipFace';
import type { RelationshipPickerProps } from './relationshipsTypes';

export function RelationshipList({ cast, relationships, portraits, shown, onPick }: RelationshipPickerProps) {
    return (
        <div className="p-5 space-y-5">
            {cast.map((from) => (
                <section key={from.name} className="space-y-2">
                    <h3 className="text-sm font-bold font-serif text-ink-900 break-words">
                        {from.name} sees…
                    </h3>
                    <div className="border border-edge rounded-xl overflow-hidden divide-y divide-edge">
                        {cast
                            .filter((to) => to.name !== from.name)
                            .map((to) => {
                                const pair = { from: from.name, to: to.name };
                                const feeling = relationships[relationshipKey(pair)]?.current;
                                const isShown = shown?.from === pair.from && shown.to === pair.to;
                                return (
                                    <button
                                        key={to.name}
                                        type="button"
                                        onClick={() => onPick(pair)}
                                        aria-pressed={feeling ? isShown : undefined}
                                        className={`w-full flex items-center gap-3 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold ${
                                            isShown ? 'bg-gold-tint' : 'hover:bg-wash'
                                        }`}
                                    >
                                        <RelationshipFace member={to} portraits={portraits} />
                                        <span className="flex-1 min-w-0 text-sm break-words">
                                            <span className="block font-semibold text-ink-900">
                                                {to.name}
                                            </span>
                                            {feeling && <span className="block text-ink-600">{feeling}</span>}
                                        </span>
                                        {!feeling && (
                                            <span className="text-xs font-semibold text-gold-ink shrink-0">
                                                Add
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                    </div>
                </section>
            ))}
        </div>
    );
}
