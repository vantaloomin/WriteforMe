/**
 * @module domain/cast/castRecords
 * What a story keeps about a character outside the cast list goes by their name: states,
 * relationships, arcs, who is in a scene, who knows a secret. These carry a new name through all of
 * it, and take the records away with a character who is removed.
 */

import { normalizeEntityId } from '@/domain/continuity/castMemberMatching';

type Dict = Record<string, unknown>;
interface Member {
    id?: string;
    name?: string;
    aliases?: string[];
}

const isDict = (value: unknown): value is Dict =>
    Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const fold = (value: unknown): string =>
    String(value ?? '')
        .trim()
        .toLowerCase();
const same = (a: unknown, b: unknown): boolean => fold(a) !== '' && fold(a) === fold(b);
const castOf = (story: Dict): Member[] => (Array.isArray(story.cast) ? (story.cast as Member[]) : []);
const PAIR = '->';
/** `cast:Ned Garrity:core_flaw`, or `cast.Ned Garrity.voice_seed` in older stories. */
const LOCK = /^(cast[:.])(.+)([:.][a-z_]+)$/;

/** Words of the story and other names of things. A character's name in them is not theirs to change. */
const NOT_A_RECORD = new Set(['cast', 'prose', 'title', 'aliases', 'initial_aliases', 'user_edited']);

/** `value` with every entry that is exactly `from`, as a value or a key, called `to`. */
function renamed(value: unknown, from: string, to: string): unknown {
    if (typeof value === 'string') return same(value, from) ? to : value;
    if (Array.isArray(value)) return value.map((one) => renamed(one, from, to));
    if (!isDict(value)) return value;
    return Object.fromEntries(
        Object.entries(value).map(([key, one]) => {
            const ends = key.split(PAIR);
            const newKey =
                ends.length === 2 && ends.some((end) => same(end, from))
                    ? ends.map((end) => (same(end, from) ? to : end)).join(PAIR)
                    : same(key, from)
                      ? to
                      : key;
            return [newKey, NOT_A_RECORD.has(key) ? one : renamed(one, from, to)];
        })
    );
}

/** The lock keys with a new name in them; `name` returning null drops the lock. */
function mapLocks(locks: unknown, name: (was: string) => string | null): Dict | undefined {
    if (!isDict(locks)) return undefined;
    return Object.fromEntries(
        Object.entries(locks).flatMap(([key, value]) => {
            const found = LOCK.exec(key);
            if (!found) return [[key, value]];
            const next = name(found[2]);
            return next === null ? [] : [[`${found[1]}${next}${found[3]}`, value]];
        })
    );
}

const wordsOf = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

/** True when a word that the new name dropped is still somewhere in the story. */
function stillSaid(story: Dict, from: string, to: string): boolean {
    const kept = new Set(wordsOf(to));
    const dropped = wordsOf(from).filter((word) => word.length > 1 && !kept.has(word));
    if (dropped.length === 0) return false;
    return new RegExp(`(?<![\\p{L}\\p{N}])(?:${dropped.join('|')})(?![\\p{L}\\p{N}])`, 'iu').test(
        JSON.stringify(story)
    );
}

/** The other character who already goes by `name`, or undefined. */
export function castNameTaken(story: object, index: number, name: string): string | undefined {
    const id = normalizeEntityId(name);
    return castOf(story as Dict).find(
        (one, i) => i !== index && one?.name && normalizeEntityId(one.name) === id
    )?.name;
}

/** Whether the written scenes use a word of `from` that `to` does not have. */
export const proseStillSays = (story: object, from: string, to: string): boolean =>
    stillSaid({ prose: (story as Dict).prose }, from, to);

/**
 * Gives a character another name everywhere the story files something under it. Texts are left as
 * they are; when one still has the old name, that name stays with the character under "Also called",
 * so that everything that reads the story knows who is meant. Nothing changes when the name is
 * already someone else's.
 */
export function renameCastMember<S extends object>(story: S, index: number, name: string): S {
    const cast = castOf(story as Dict);
    const from = String(cast[index]?.name || '').trim();
    const to = name.trim();
    if (!cast[index] || !to || from === to || castNameTaken(story, index, to)) return story;

    const member: Member = {
        ...cast[index],
        name: to,
        // What they know is filed under their id, which without one is made from their name.
        id: cast[index].id || from || undefined
    };
    const swapped = cast.map((one, i) => (i === index ? member : one));
    if (!from) return { ...story, cast: swapped };

    const next: Dict = { ...(renamed(story, from, to) as Dict), cast: swapped };
    const locks = mapLocks((story as Dict).user_edited, (was) => (same(was, from) ? to : was));
    if (locks) next.user_edited = locks;

    const isKept = stillSaid({ ...next, user_edited: undefined }, from, to);
    const others = (member.aliases || []).filter((alias) => !same(alias, to) && !same(alias, from));
    if (isKept) member.aliases = [...others, from];
    else if (member.aliases) member.aliases = others;

    const memory = next.memory;
    if (isKept && isDict(memory) && isDict(memory.entities)) {
        const entityId = normalizeEntityId(member.id);
        const entity = memory.entities[entityId];
        if (isDict(entity)) {
            const known = Array.isArray(entity.aliases) ? (entity.aliases as string[]) : [];
            if (!known.some((alias) => same(alias, from))) {
                memory.entities[entityId] = { ...entity, aliases: [...known, from] };
            }
        }
    }
    return next as S;
}

/**
 * Takes a character out of the cast, with their state, their relationships, their arc and what they
 * know. Scenes and texts that have them are left as they are.
 */
export function removeCastMember<S extends object>(story: S, index: number): S {
    const cast = castOf(story as Dict);
    const member = cast[index];
    if (!member) return story;
    const { user_edited, character_states, relationships, character_arcs, secret_vault, epistemic_graph } =
        story as Dict;
    const names = [member.name, member.id, ...(member.aliases || [])];
    const isThem = (value: unknown): boolean => names.some((name) => same(name, value));
    const entityId = normalizeEntityId(member.id || member.name);
    const next: Dict = { ...story, cast: cast.filter((_, i) => i !== index) };

    // Older stories lock by place in the list, and everyone after them moves up one.
    const locks = mapLocks(user_edited, (was) => {
        if (/^\d+$/.test(was))
            return Number(was) === index ? null : String(Number(was) - (Number(was) > index ? 1 : 0));
        return isThem(was) ? null : was;
    });
    if (locks) next.user_edited = locks;
    if (isDict(character_states)) {
        next.character_states = Object.fromEntries(
            Object.entries(character_states).filter(([name]) => !isThem(name))
        );
    }
    if (isDict(relationships)) {
        next.relationships = Object.fromEntries(
            Object.entries(relationships).filter(([pair]) => !pair.split(PAIR).some(isThem))
        );
    }
    if (Array.isArray(character_arcs)) {
        next.character_arcs = (character_arcs as Dict[]).filter(
            (arc) => ![arc?.char_id, arc?.id, arc?.character_name].some(isThem)
        );
    }
    if (Array.isArray(secret_vault)) {
        const without = (list: unknown) => (Array.isArray(list) ? list.filter((one) => !isThem(one)) : list);
        next.secret_vault = (secret_vault as Dict[]).map((secret) => ({
            ...secret,
            ...(secret.known_by_characters !== undefined && {
                known_by_characters: without(secret.known_by_characters)
            }),
            ...(secret.concealed_from_characters !== undefined && {
                concealed_from_characters: without(secret.concealed_from_characters)
            })
        }));
    }
    if (isDict(epistemic_graph)) {
        const { holds_belief_edges, second_order_edges } = epistemic_graph;
        const without = (edges: unknown, ends: string[]) =>
            Array.isArray(edges)
                ? (edges as Dict[]).filter((edge) => !ends.some((end) => edge[end] === entityId))
                : edges;
        next.epistemic_graph = {
            ...epistemic_graph,
            holds_belief_edges: without(holds_belief_edges, ['holder_id']),
            second_order_edges: without(second_order_edges, ['observer_id', 'target_agent_id'])
        };
    }
    return next as S;
}

/** How many scenes have the character in them, and how many of those are not written yet. */
export function scenesWithCastMember(story: object, index: number): { planned: number; written: number } {
    const { scenes, prose } = story as { scenes?: unknown; prose?: Dict };
    const member = castOf(story as Dict)[index];
    const names = [member?.name, member?.id, ...(member?.aliases || [])];
    const count = { planned: 0, written: 0 };
    Object.entries(isDict(scenes) || Array.isArray(scenes) ? (scenes as Dict) : {}).forEach(
        ([sequence, list]) => {
            if (!Array.isArray(list)) return;
            (list as Dict[]).forEach((scene, at) => {
                const here = [scene?.characters_present, scene?.cast_ids, scene?.pov_character].flat();
                if (!here.some((one) => names.some((name) => same(name, one)))) return;
                count[prose?.[`${sequence}-${at}`] ? 'written' : 'planned'] += 1;
            });
        }
    );
    return count;
}
