/**
 * @module views/writer/SceneIllustration
 * An illustration of the scene, with what can be done to it, or a note while it is drawn.
 */

import { Loader2, RefreshCw, Trash2 } from '@/components';

export interface SceneIllustrationProps {
    src: string | null | undefined;
    /** What it shows, for who cannot see it. */
    alt: string;
    /** Beside other text instead of above a page of it. */
    isSmall?: boolean;
    isDrawing?: boolean;
    /** Whether some step is running. */
    isBusy?: boolean;
    /** Leave out for a picture that is not drawn again. */
    onDraw?: () => void;
    onDelete: () => void;
}

// Shown on hover, and always where there is no pointer to hover with.
const TOOLS =
    'absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 bg-gradient-to-t from-black/70 to-transparent transition-opacity [@media(hover:hover)]:opacity-0 group-hover:!opacity-100 group-focus-within:!opacity-100';
const TOOL =
    'w-11 h-11 md:w-9 md:h-9 flex items-center justify-center rounded-xl bg-black/60 hover:bg-black/80 text-white transition-colors cursor-pointer disabled:opacity-50';

export function SceneIllustration(props: SceneIllustrationProps) {
    const { src, alt, isSmall = false, isDrawing = false, onDraw, onDelete } = props;
    if (src) {
        return (
            <div
                className={`group relative aspect-video w-full overflow-hidden border border-edge-strong bg-inset ${
                    isSmall ? 'max-w-xs mt-2 rounded-xl' : 'max-w-3xl mx-auto rounded-2xl'
                }`}
            >
                <img src={src} alt={alt} className="w-full h-full object-cover" />
                <div className={TOOLS}>
                    <button
                        type="button"
                        onClick={onDelete}
                        className={TOOL}
                        aria-label="Delete the illustration"
                        title="Delete the illustration"
                    >
                        <Trash2 size={14} />
                    </button>
                    {onDraw && (
                        <button
                            type="button"
                            onClick={onDraw}
                            disabled={isDrawing || props.isBusy}
                            className={TOOL}
                            aria-label="Illustrate again"
                            title="Illustrate again"
                        >
                            <RefreshCw size={14} className={isDrawing ? 'animate-spin' : ''} />
                        </button>
                    )}
                </div>
            </div>
        );
    }
    if (!isDrawing) return null;
    return (
        <div className="rounded-2xl border border-dashed border-gold-edge p-8 max-w-3xl mx-auto flex items-center justify-center gap-3 text-sm text-ink-700">
            <Loader2 size={18} className="animate-spin text-gold-ink" aria-hidden="true" />
            Drawing the illustration
        </div>
    );
}
