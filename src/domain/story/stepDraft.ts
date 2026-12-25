/**
 * @module domain/story/stepDraft
 * What a planning step wrote, and what a check said about it, for a person to read. Both are made
 * for the model: the draft is in tags, and a finding names the agent and the tags it wants.
 */

import {
    CHARACTER_ARC_LABELS,
    GENRE_LABELS,
    PROSE_STYLE_LABELS,
    STORY_ARC_LABELS,
    TONE_LABELS
} from '@/config/storyFieldLabels';
import { decodeXmlEntities, extractTag } from '@/utils';

const LABELS: Record<string, string> = {
    ...STORY_ARC_LABELS,
    ...GENRE_LABELS,
    ...TONE_LABELS,
    ...PROSE_STYLE_LABELS,
    ...CHARACTER_ARC_LABELS
};

const words = (tag: string): string => tag.replace(/[_-]+/g, ' ');
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** A draft without its tags: the text of a scene as it is, a plan as one "Title: …" line per part. */
export function readableDraft(raw: string): string {
    const prose = extractTag(raw, 'prose_text');
    if (prose) return decodeXmlEntities(prose).trim();
    const plain = raw
        .replace(/```\w*/g, '')
        .replace(/<([\w-]+)(?:\s[^>]*)?>([^<]*)<\/\1>/g, (_, tag: string, text: string) =>
            text.trim() ? `\n${LABELS[tag] || capital(words(tag))}: ${text.trim()}\n` : ''
        )
        .replace(/\s*\n\s*/g, '\n')
        // What is left are the tags around a scene, an act or a list: a gap.
        .replace(/\s*<\/?[a-z][^>]*>\s*/gi, '\n\n')
        .replace(/\n{3,}/g, '\n\n');
    return decodeXmlEntities(plain).trim();
}

/** "Act Agent: Act 2 is missing <title>" is "Act 2 is missing title". */
export const plainFinding = (finding: string): string =>
    capital(
        finding
            .replace(/^(?:[A-Z][\w&]* ){1,4}Agent: /, '')
            .replace(/></g, '>: <')
            .replace(/<\/?([a-z][\w-]*)\s*\/?>/gi, (_, tag: string) => words(tag))
            // A heading it wants, as "[DRAMATIC ARC]", and what it counted, as "(114 chars, min 120 required)".
            .replace(/(?:required heading )?\[([A-Z][^\]a-z]*)\]/g, (_, heading: string) =>
                heading.toLowerCase()
            )
            .replace(/ \((?:got \d+|\d+ chars[^)]*)\)/g, '')
            .replace(/\(s\)/g, '')
            .replace(/^Must generate \d+ acts \(got \d+; missing (.+)\)$/, '$1 is missing')
            .replace(/\bmandate too short/, 'is described too briefly')
            .trim()
    );

/** All findings of one check. What one act or scene is missing is one line, however many parts. */
export function plainFindings(findings: string[]): string[] {
    const missing = new Map<string, string[]>();
    const lines = findings.map(plainFinding).filter(Boolean);
    const said = lines.map((line) => {
        const [, subject, part] = line.match(/^(\w+ [\d.]+) is missing (?:an? )?([^.]+)$/) || [];
        if (!subject) return line;
        const parts = missing.get(subject) || [];
        missing.set(subject, [...parts, part]);
        return subject;
    });
    return [...new Set(said)].map((line) => {
        const parts = missing.get(line);
        return parts ? `${line} is missing ${parts.join(', ')}` : line;
    });
}
