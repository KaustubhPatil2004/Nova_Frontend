import { describe, expect, it } from 'vitest';
import { EditorStep, StatementType } from '@/types/testAction.types';
import { blockRange, isVisible, moveStep, planMove } from '../stepBlocks';

/**
 * Builds steps from an outline: one line per step, two spaces of indent per level.
 * A line in capitals naming a statement type is a statement; `-` after it means collapsed.
 */
function outline(text: string): EditorStep[] {
    return text.trim().split('\n').map((line, i) => {
        const name = line.trim();
        const depth = (line.length - line.trimStart().length) / 2;
        const [type, flag] = name.split(' ');
        const base = { id: name, number: i + 1, depth };
        if (['IF', 'ELSE_IF', 'ELSE', 'FOR_LOOP', 'WHILE_LOOP', 'FOR_EACH'].includes(type)) {
            return { ...base, stepType: 'STATEMENT', statement: { statementType: type as StatementType, body: [], expanded: flag !== '-' } };
        }
        return { ...base, stepType: 'ACTION', text: name };
    });
}

/** The steps back as an outline, to compare with the expected one. */
const show = (steps: EditorStep[]) => steps.map((s) => `${'  '.repeat(s.depth)}${s.id}`).join('\n');

function move(text: string, active: string, over: string, shift = 0) {
    const result = moveStep(outline(text), active, over, shift);
    if (!result) return 'no change';
    if ('error' in result) return `error: ${result.error}`;
    expect(result.steps.map((s) => s.number)).toEqual(result.steps.map((_, i) => i + 1));
    return show(result.steps);
}

const list = `
a
b
c
FOR_EACH
  x
  y
d`;

describe('moving a loop', () => {
    it('takes its own steps when dragged up, and leaves the rows it passes alone', () => {
        expect(move(list, 'FOR_EACH', 'a')).toBe(`
FOR_EACH
  x
  y
a
b
c
d`.trim());
    });

    it('takes its own steps when dragged down', () => {
        const text = `
FOR_EACH
  x
  y
a
b`;
        expect(move(text, 'FOR_EACH', 'b')).toBe(`
a
b
FOR_EACH
  x
  y`.trim());
    });

    it('goes inside another loop when dropped on its header from above', () => {
        const text = `
FOR_LOOP
  x
WHILE_LOOP
  y`;
        expect(move(text, 'FOR_LOOP', 'WHILE_LOOP')).toBe(`
WHILE_LOOP
  FOR_LOOP
    x
  y`.trim());
    });

    it('keeps the shape of nested loops and can leave its parent', () => {
        const text = `
a
FOR_EACH
  b
  WHILE_LOOP
    c
    d
  e`;
        expect(move(text, 'WHILE_LOOP', 'a')).toBe(`
WHILE_LOOP
  c
  d
a
FOR_EACH
  b
  e`.trim());
    });

    it('moves a collapsed loop with its hidden steps', () => {
        const text = `
a
FOR_EACH -
  x
  y`;
        expect(move(text, 'FOR_EACH -', 'a')).toBe(`
FOR_EACH -
  x
  y
a`.trim());
    });

    it('drops after a collapsed loop, not into its hidden steps', () => {
        const text = `
a
FOR_EACH -
  x
b`;
        expect(move(text, 'a', 'FOR_EACH -')).toBe(`
FOR_EACH -
  x
a
b`.trim());
    });

    it('cannot be dropped into itself', () => {
        expect(move(list, 'FOR_EACH', 'x')).toBe('no change');
    });
});

describe('moving a single step', () => {
    it('joins a loop when dropped on one of its steps', () => {
        expect(move(list, 'a', 'x')).toBe(`
b
c
FOR_EACH
  x
  a
  y
d`.trim());
    });

    it('joins a loop when dropped on its header from above', () => {
        expect(move(list, 'c', 'FOR_EACH')).toBe(`
a
b
FOR_EACH
  c
  x
  y
d`.trim());
    });

    it('stays at the loop level when dropped on its last step, and leaves it when dragged left', () => {
        const inside = `
a
b
c
FOR_EACH
  x
  y
  a
d`.trim();
        expect(move(list, 'a', 'y')).toBe(inside.replace('a\nb', 'b'));
        expect(move(list, 'a', 'y', -1)).toBe(`
b
c
FOR_EACH
  x
  y
a
d`.trim());
    });

    it('changes level when dragged sideways in place', () => {
        expect(move(list, 'y', 'y', -1)).toBe(list.trim().replace('  y', 'y'));
        // The first step of a loop with more steps after it can't leave without taking them along.
        expect(move(list, 'x', 'x', -1)).toBe('no change');
        expect(move(list, 'a', 'a', 1)).toBe('no change');
    });

    it('leaves a loop when dragged out above it', () => {
        expect(move(list, 'y', 'FOR_EACH')).toBe(`
a
b
c
y
FOR_EACH
  x
d`.trim());
    });

    it('only goes as deep or shallow as the spot allows', () => {
        // Below a header with steps, the only level is inside it.
        expect(planMove(outline(list), 0, 3, -5)).toMatchObject({ depth: 1, minDepth: 1, maxDepth: 1 });
        // Between the last step of a loop and the next outer step: either level.
        expect(planMove(outline(list), 0, 5, 0)).toMatchObject({ depth: 1, minDepth: 0, maxDepth: 1 });
        expect(planMove(outline(list), 0, 5, 3)).toMatchObject({ depth: 1 });
    });
});

const chain = `
a
IF
  x
ELSE_IF
  y
ELSE
  z
b`;

describe('IF / ELSE IF / ELSE', () => {
    it('moves the whole chain when the IF is dragged', () => {
        expect(blockRange(outline(chain), 1)).toEqual({ start: 1, end: 7 });
        expect(move(chain, 'IF', 'b')).toBe(`
a
b
IF
  x
ELSE_IF
  y
ELSE
  z`.trim());
    });

    it('refuses to leave an ELSE without its IF', () => {
        expect(move(chain, 'ELSE', 'a')).toMatch(/^error: An ELSE IF or ELSE has to come right after its IF/);
        expect(move(chain, 'b', 'ELSE_IF')).toMatch(/^error:/);
    });

    it('allows steps to move inside a branch', () => {
        expect(move(chain, 'b', 'z')).toBe(chain.trim().replace('ELSE\n  z\nb', 'ELSE\n  b\n  z'));
    });

    it('drops after a collapsed IF and its branches', () => {
        const text = `
a
IF -
  x
ELSE
  z
b`;
        expect(move(text, 'a', 'IF -')).toBe(`
IF -
  x
ELSE
  z
a
b`.trim());
    });
});

describe('isVisible', () => {
    it('hides steps under a collapsed statement at any depth', () => {
        const steps = outline(`
FOR_EACH -
  WHILE_LOOP
    x
a`);
        expect(steps.map((_, i) => isVisible(steps, i))).toEqual([true, false, false, true]);
    });
});
