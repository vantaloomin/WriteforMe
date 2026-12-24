/**
 * @module views/writer/ProseEditorBox
 * The scene's whole text in one box, with the bar that rewrites the selected passage. What is
 * typed is saved as it goes; see `useProseEditor`.
 */

import { useRef, useState } from 'react';
import type { ProseEditor } from '@/hooks/useProseEditor';
import { PassageRewriteBar } from './PassageRewriteBar';
import { SelectionEcho } from './SelectionEcho';
import type { WriterManuscriptPaneProps } from './writerTypes';

/** SelectionEcho lies under the box with the same classes so their lines agree. */
const BOX_CLASS =
    'w-full font-serif text-[1.125rem] leading-[1.85] text-ink-900 bg-surface/90 border-l-2 border-gold-edge pl-6 pr-4 py-4 rounded-r-xl border-y border-r border-edge-soft shadow-inner';

export interface ProseEditorBoxProps
    extends Pick<
        WriterManuscriptPaneProps,
        'selectedSequence' | 'selectedScene' | 'handleRewritePassage' | 'loading'
    > {
    editor: ProseEditor;
    /** Ends the edit: Esc or Ctrl+Enter in the box. */
    onDone: () => void;
}

export function ProseEditorBox({
    editor,
    onDone,
    selectedSequence,
    selectedScene,
    handleRewritePassage,
    loading
}: ProseEditorBoxProps) {
    const boxRef = useRef<HTMLTextAreaElement | null>(null);
    const [isRewriting, setIsRewriting] = useState(false);
    const { draft, setDraft } = editor;
    return (
        <div className="space-y-4 max-w-3xl mx-auto animate-fade-in py-2">
            <div className="relative">
                <SelectionEcho boxRef={boxRef} text={draft} className={BOX_CLASS} />
                <textarea
                    ref={boxRef}
                    aria-label="Scene text"
                    value={draft}
                    // What is typed while a passage is rewritten would be lost to the result.
                    readOnly={isRewriting}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
                            e.preventDefault();
                            onDone();
                        }
                    }}
                    rows={Math.max(16, draft.split('\n').length + 2)}
                    className={`${BOX_CLASS} relative block !bg-transparent outline-none focus:ring-1 focus:ring-gold-edge transition-all resize-y`}
                    autoFocus
                />
            </div>
            {handleRewritePassage && (
                <PassageRewriteBar
                    seqIdx={selectedSequence}
                    sceneIdx={selectedScene}
                    draft={draft}
                    setDraft={setDraft}
                    textareaRef={boxRef}
                    onRewrite={handleRewritePassage}
                    disabled={loading}
                    onBusyChange={setIsRewriting}
                />
            )}
        </div>
    );
}
