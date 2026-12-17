'use client';
import { type RefObject, useEffect, useReducer, useRef } from 'react';

import {
  createFormStepsState,
  type FormStep,
  formStepsReducer,
  type FormStepsAction,
  resolveActiveIndex,
} from './form-steps-reducer';

export type UseFormStepsOptions = {
  steps: readonly FormStep[];
  /** Defaults to the first step. */
  initialStepId?: string;
};

export type FormSteps = {
  steps: readonly FormStep[];
  activeStep: FormStep;
  activeIndex: number;
  isFirst: boolean;
  isLast: boolean;
  isCompleted: (id: string) => boolean;
  /** Ignored for later steps unless every step up to them is completed. Reopens the step. */
  goTo: (id: string) => void;
  /** Marks the active step as completed and opens the next one. */
  goToNext: () => void;
  goToPrevious: () => void;
  markCompleted: (id: string) => void;
  /** Put on the step heading together with `tabIndex={-1}`: it receives focus on every step change. */
  headingRef: RefObject<HTMLHeadingElement | null>;
};

/**
 * Client state for a multi-step form. Changing step scrolls to the top and moves focus to the
 * element holding `headingRef`, except on first render.
 */
export function useFormSteps({ steps, initialStepId }: UseFormStepsOptions): FormSteps {
  const [state, dispatch] = useReducer(
    (current: ReturnType<typeof createFormStepsState>, action: FormStepsAction) =>
      formStepsReducer(current, action, steps),
    undefined,
    () => createFormStepsState(steps, initialStepId),
  );

  const activeIndex = resolveActiveIndex(state, steps);
  const activeStep = steps[activeIndex];

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const shownStepId = useRef(activeStep?.id);
  useEffect(() => {
    if (shownStepId.current === activeStep?.id) {
      return;
    }
    shownStepId.current = activeStep?.id;
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [activeStep?.id]);

  return {
    steps,
    activeStep: activeStep as FormStep,
    activeIndex,
    isFirst: activeIndex === 0,
    isLast: activeIndex === steps.length - 1,
    isCompleted: (id) => state.completedStepIds.includes(id),
    goTo: (id) => dispatch({ type: 'goTo', id }),
    goToNext: () => dispatch({ type: 'next' }),
    goToPrevious: () => dispatch({ type: 'previous' }),
    markCompleted: (id) => dispatch({ type: 'complete', id }),
    headingRef,
  };
}
