export type FormStep = {
  id: string;
  label: string;
};

export type FormStepsState = {
  activeStepId: string;
  completedStepIds: readonly string[];
};

export type FormStepsAction =
  | { type: 'goTo'; id: string }
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'complete'; id: string };

const indexOfStep = (steps: readonly FormStep[], id: string) =>
  steps.findIndex((step) => step.id === id);

export function createFormStepsState(
  steps: readonly FormStep[],
  initialStepId?: string,
): FormStepsState {
  const initial = steps.find((step) => step.id === initialStepId) ?? steps[0];
  return { activeStepId: initial?.id ?? '', completedStepIds: [] };
}

/**
 * Index of the active step. If it was removed from `steps`, falls back to the first step that is
 * not completed, so the user lands where they were in the flow instead of on the first step.
 */
export function resolveActiveIndex(state: FormStepsState, steps: readonly FormStep[]): number {
  const index = indexOfStep(steps, state.activeStepId);
  if (index !== -1) {
    return index;
  }
  const firstOpen = steps.findIndex((step) => !state.completedStepIds.includes(step.id));
  return firstOpen === -1 ? Math.max(steps.length - 1, 0) : firstOpen;
}

/**
 * A step can be opened when it is the active one, an earlier one, or completed along with every
 * step before it.
 */
export function isStepReachable(
  state: FormStepsState,
  steps: readonly FormStep[],
  id: string,
): boolean {
  const index = indexOfStep(steps, id);
  if (index === -1) {
    return false;
  }
  return (
    index <= resolveActiveIndex(state, steps) ||
    steps.slice(0, index + 1).every((step) => state.completedStepIds.includes(step.id))
  );
}

/**
 * Going back to a step clears its completion, so the steps after it stay locked until Next
 * validates it again.
 */
function reopen(state: FormStepsState, id: string): FormStepsState {
  return {
    activeStepId: id,
    completedStepIds: state.completedStepIds.filter((completedId) => completedId !== id),
  };
}

function withCompleted(state: FormStepsState, id: string): FormStepsState {
  return state.completedStepIds.includes(id)
    ? state
    : { ...state, completedStepIds: [...state.completedStepIds, id] };
}

/** Pure transitions for `useFormSteps`. Unknown ids and unreachable steps leave the state as is. */
export function formStepsReducer(
  state: FormStepsState,
  action: FormStepsAction,
  steps: readonly FormStep[],
): FormStepsState {
  const activeIndex = resolveActiveIndex(state, steps);
  switch (action.type) {
    case 'goTo':
      return isStepReachable(state, steps, action.id) ? reopen(state, action.id) : state;
    case 'next': {
      const active = steps[activeIndex];
      const completed = active ? withCompleted(state, active.id) : state;
      const next = steps[activeIndex + 1];
      return next ? { ...completed, activeStepId: next.id } : completed;
    }
    case 'previous': {
      const previous = steps[activeIndex - 1];
      return previous ? reopen(state, previous.id) : state;
    }
    case 'complete':
      return indexOfStep(steps, action.id) === -1 ? state : withCompleted(state, action.id);
  }
}
