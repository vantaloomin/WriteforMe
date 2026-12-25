import { describe, expect, it } from 'vitest';
import { plainFinding, plainFindings, readableDraft } from '@/domain/story';

describe('stepDraft', () => {
    it('shows a plan as one line per part, with a gap between its scenes', () => {
        const raw = `\`\`\`xml
<scenes>
  <scene id="1">
    <title>The tide office</title>
    <goal>Mara wants the &amp; ledger</goal>
    <characters_present></characters_present>
    <beats><beat>She lies</beat><beat>He lets her</beat></beats>
  </scene>
  <scene id="2">
    <title>Low water</title>
    <inciting_incident>The bell rings</inciting_incident>
  </scene>
</scenes>
\`\`\``;
        expect(readableDraft(raw)).toBe(
            [
                'Title: The tide office',
                'Goal: Mara wants the & ledger',
                '',
                'Beat: She lies',
                'Beat: He lets her',
                '',
                'Title: Low water',
                'Inciting incident: The bell rings'
            ].join('\n')
        );
    });

    it('shows the text of a scene as it is written', () => {
        const raw = '<thinking>plan</thinking><prose_text>\nShe said: no.\n\n“Go,” he said.\n</prose_text>';
        expect(readableDraft(raw)).toBe('She said: no.\n\n“Go,” he said.');
        expect(readableDraft('An answer without tags.')).toBe('An answer without tags.');
    });

    it('says a finding without the name of the agent or the tags it asks for', () => {
        expect(plainFinding('Act Agent: Act 2 is missing <act_end_handoff><point_of_no_return>')).toBe(
            'Act 2 is missing act end handoff: point of no return'
        );
        expect(plainFinding('Story Arc Agent: Missing core thematic argument')).toBe(
            'Missing core thematic argument'
        );
        expect(plainFinding('the ending: too soft')).toBe('The ending: too soft');
        expect(plainFinding('Act Agent: Act 1 mandate too short (114 chars, min 120 required)')).toBe(
            'Act 1 is described too briefly'
        );
    });

    it('says in one line what one act is missing', () => {
        expect(
            plainFindings([
                'Act Agent: Must generate 3 acts (got 2; missing Act 3)',
                'Act Agent: Act 1 is missing required heading [DRAMATIC ARC & PACING CURVES]',
                'Act Agent: Act 1 must include at least 1 concrete thread collision knot(s) (got 0)',
                'Act Agent: Act 1 is missing <act_end_handoff><point_of_no_return>',
                'Act Agent: Act 2 is missing required heading [DRAMATIC ARC & PACING CURVES]'
            ])
        ).toEqual([
            'Act 3 is missing',
            'Act 1 is missing dramatic arc & pacing curves, act end handoff: point of no return',
            'Act 1 must include at least 1 concrete thread collision knot',
            'Act 2 is missing dramatic arc & pacing curves'
        ]);
    });
});
