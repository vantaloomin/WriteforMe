/**
 * @module components/modals/UnsavedQuestion
 * What a dialog asks when it is closed with something typed in it. Closing with nothing changed
 * never asks.
 */

import { StudioConfirmModal } from './StudioConfirmModal';

export interface UnsavedQuestionProps {
    isOpen: boolean;
    onSave: () => void;
    onDiscard: () => void;
    onKeepEditing: () => void;
}

export function UnsavedQuestion({ isOpen, onSave, onDiscard, onKeepEditing }: UnsavedQuestionProps) {
    return (
        <StudioConfirmModal
            isOpen={isOpen}
            title="Save your changes?"
            confirmLabel="Save"
            secondaryLabel="Discard"
            isSecondaryDestructive
            cancelLabel="Keep editing"
            onConfirm={onSave}
            onSecondary={onDiscard}
            onCancel={onKeepEditing}
        />
    );
}
