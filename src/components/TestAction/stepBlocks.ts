import { EditorStep } from '@/types/testAction.types';

/**
 * Moving steps in the editor's flat list.
 *
 * The editor keeps steps as one flat list with a `depth` per row: a statement's body is the run of
 * rows after it that are deeper than it. Moving a statement therefore has to move that whole run,
 * and must leave the depth of every other row alone, or rows get pulled into (or dropped out of) a
 * block they were never part of.
 */

const BRANCHES = ['ELSE_IF', 'ELSE'];

const isBranch = (step: EditorStep | undefined) =>
    step?.stepType === 'STATEMENT' && BRANCHES.includes(step.statement!.statementType);

const isExpandedStatement = (step: EditorStep | undefined) =>
    step?.stepType === 'STATEMENT' && step.statement?.expanded !== false;

/** End (exclusive) of the rows nested under `index`: the step itself and everything deeper after it. */
function ownEnd(steps: EditorStep[], index: number): number {
    const depth = steps[index].depth;
    let end = index + 1;
    while (end < steps.length && steps[end].depth > depth) end++;
    return end;
}

/**
 * The rows that move together with `index`: the step and its body. Dragging an IF also takes the
 * ELSE IF / ELSE branches that follow it, so the chain is never split.
 */
export function blockRange(steps: EditorStep[], index: number): { start: number; end: number } {
    let end = ownEnd(steps, index);
    if (steps[index].statement?.statementType === 'IF') {
        while (end < steps.length && steps[end].depth === steps[index].depth && isBranch(steps[end])) {
            end = ownEnd(steps, end);
        }
    }
    return { start: index, end };
}

/** Whether a row is shown, i.e. no statement above it is collapsed. */
export function isVisible(steps: EditorStep[], index: number): boolean {
    let depth = steps[index].depth;
    for (let i = index - 1; i >= 0 && depth > 0; i--) {
        if (steps[i].depth < depth) {
            if (steps[i].stepType === 'STATEMENT' && steps[i].statement?.expanded === false) return false;
            depth = steps[i].depth;
        }
    }
    return true;
}

/** ELSE IF / ELSE rows that don't directly follow an IF or ELSE IF branch at their level. */
function countOrphanBranches(steps: EditorStep[]): number {
    let orphans = 0;
    steps.forEach((step, i) => {
        if (!isBranch(step)) return;
        let prev = i - 1;
        while (prev >= 0 && steps[prev].depth > step.depth) prev--;
        const sibling = prev >= 0 && steps[prev].depth === step.depth ? steps[prev] : undefined;
        const type = sibling?.statement?.statementType;
        if (sibling?.stepType !== 'STATEMENT' || (type !== 'IF' && type !== 'ELSE_IF')) orphans++;
    });
    return orphans;
}

export interface MovePlan {
    /** Index in `steps` of the first row that moves. */
    start: number;
    /** Index in `steps` just past the last row that moves. */
    end: number;
    /** Where the moved rows go, as an index into the list without them. */
    insertAt: number;
    /** Depth the dragged step gets; its body keeps its depth relative to it. */
    depth: number;
    minDepth: number;
    maxDepth: number;
}

/**
 * Where a drop of `activeIndex` onto `overIndex` puts the dragged block.
 *
 * Dragging up places it before the row it lands on, dragging down after it. Landing on an open
 * statement while dragging down puts the block inside it, as its first step. The depth defaults to
 * the level of the row it lands on, and `levelShift` (from dragging sideways) moves it within the
 * levels that are valid at that spot. Dropping a step back on itself only changes its level.
 */
export function planMove(steps: EditorStep[], activeIndex: number, overIndex: number, levelShift = 0): MovePlan | null {
    if (activeIndex < 0 || overIndex < 0) return null;
    const { start, end } = blockRange(steps, activeIndex);
    if (overIndex > start && overIndex < end) return null;

    const size = end - start;
    const rest = [...steps.slice(0, start), ...steps.slice(end)];
    const over = overIndex < start ? overIndex : overIndex - size;

    let insertAt: number;
    let depth: number;
    if (overIndex === start) {
        // Dropped where it was: only dragging sideways can change its level.
        insertAt = start;
        depth = steps[start].depth;
    } else if (overIndex < start) {
        insertAt = over;
        depth = rest[over].depth;
    } else if (isExpandedStatement(rest[over])) {
        insertAt = over + 1;
        depth = rest[over].depth + 1;
    } else {
        // After the row, and after its hidden body if it is a collapsed statement. Past a collapsed
        // IF's ELSE IF / ELSE branches too, so the drop doesn't split the chain.
        insertAt = ownEnd(rest, over);
        const type = rest[over].statement?.statementType;
        if (type === 'IF' || type === 'ELSE_IF') {
            while (insertAt < rest.length && rest[insertAt].depth === rest[over].depth && isBranch(rest[insertAt])) {
                insertAt = ownEnd(rest, insertAt);
            }
        }
        depth = rest[over].depth;
    }

    // The row above the gap, as the user sees it: skip rows hidden in a collapsed statement.
    let above = insertAt - 1;
    while (above >= 0 && !isVisible(rest, above)) above--;
    const maxDepth = above < 0 ? 0 : rest[above].depth + (isExpandedStatement(rest[above]) ? 1 : 0);
    // Any shallower and the row below the gap would end up inside the moved block.
    const minDepth = Math.min(insertAt < rest.length ? rest[insertAt].depth : 0, maxDepth);

    depth = Math.min(Math.max(depth + levelShift, minDepth), maxDepth);
    return { start, end, insertAt, depth, minDepth, maxDepth };
}

/** Applies a plan: the moved rows keep their shape, every other row keeps its depth. */
export function applyMove(steps: EditorStep[], plan: MovePlan): EditorStep[] {
    const shift = plan.depth - steps[plan.start].depth;
    const moved = steps.slice(plan.start, plan.end).map((step) => ({ ...step, depth: step.depth + shift }));
    const rest = [...steps.slice(0, plan.start), ...steps.slice(plan.end)];
    rest.splice(plan.insertAt, 0, ...moved);
    return rest.map((step, i) => ({ ...step, number: i + 1 }));
}

/**
 * Moves the dragged step (with its body) to where it was dropped.
 * Returns null when nothing changes, or an error when the move would break an IF / ELSE chain.
 */
export function moveStep(
    steps: EditorStep[], activeId: string, overId: string, levelShift = 0,
): { steps: EditorStep[] } | { error: string } | null {
    const plan = planMove(steps, steps.findIndex((s) => s.id === activeId), steps.findIndex((s) => s.id === overId), levelShift);
    if (!plan) return null;
    const next = applyMove(steps, plan);
    if (next.every((step, i) => step.id === steps[i].id && step.depth === steps[i].depth)) return null;
    if (countOrphanBranches(next) > countOrphanBranches(steps)) {
        return { error: 'An ELSE IF or ELSE has to come right after its IF. Move the IF to move the whole chain.' };
    }
    return { steps: next };
}
