/**
 * @module views/writer/SceneIllustration
 * The scene's picture above its text, with redraw and delete on it, or a note while it is drawn.
 */

import { Loader2, RefreshCw, Trash2 } from '@/components';

export interface SceneIllustrationProps {
    src: string | null | undefined;
    isDrawing: boolean;
    /** Whether some step is running. */
    isBusy: boolean;
    onDraw: () => void;
    onDelete: () => void;
}

export function SceneIllustration({ src, isDrawing, isBusy, onDraw, onDelete }: SceneIllustrationProps) {
    if (src) {
        return (
            <div className="mb-8 group relative rounded-2xl overflow-hidden border border-edge-strong shadow-md bg-surface/50 max-w-3xl mx-auto">
                <div className="relative aspect-video w-full overflow-hidden bg-inset/40">
                    <img
                        src={src}
                        alt="Scene Illustration"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex items-end justify-end gap-2 p-4">
                        <button
                            type="button"
                            onClick={onDelete}
                            className="bg-rose-950/70 hover:bg-rose-900 text-rose-200 backdrop-blur-xs p-2 rounded-xl transition-colors cursor-pointer shadow-sm mr-auto"
                            aria-label="Delete Illustration"
                            title="Delete Illustration"
                        >
                            <Trash2 size={13} />
                        </button>
                        <button
                            type="button"
                            onClick={onDraw}
                            disabled={isDrawing || isBusy}
                            className="bg-black/60 hover:bg-black/80 text-white backdrop-blur-xs p-2 rounded-xl transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                            aria-label="Regenerate Illustration"
                            title="Regenerate Illustration"
                        >
                            <RefreshCw size={13} className={isDrawing ? 'animate-spin' : ''} />
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    if (!isDrawing) return null;
    return (
        <div className="mb-8 rounded-2xl border border-dashed border-gold-edge/60 bg-gold-tint/20 p-8 max-w-3xl mx-auto flex items-center justify-center gap-3 text-sm text-ink-700">
            <Loader2 size={18} className="animate-spin text-gold-ink" aria-hidden="true" />
            Drawing the illustration
        </div>
    );
}
