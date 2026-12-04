import { Check, Edit } from '@obosbbl/grunnmuren-icons-react';
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react';
import { type ReactNode, use, useEffect, useState } from 'react';
import {
  Wizard,
  WizardStateContext,
  WizardStep,
  type WizardStepProps,
  WizardStepList,
  type WizardProps,
} from 'react-aria-components/Wizard';

import { UNSAFE_ProgressBar as ProgressBar } from '../progress-bar';
import { translations } from '../translations';
import { useLocale } from '../use-locale';
import { ScrollButton } from '../utils/horizontal-scroll';

type StepperProps = Omit<WizardProps, 'children' | 'orientation'> & {
  children: ReactNode;
};

const Stepper = ({ children, ...restProps }: StepperProps) => {
  const locale = useLocale();

  const [emblaRef, emblaApi] = useEmblaCarousel({
    dragFree: true,
    breakpoints: {
      // disable the carousel on large screens
      '(width >= 64rem)': { active: false },
    },
  });

  return (
    <Wizard {...restProps} data-slot="stepper-container" ref={emblaRef}>
      <WizardStepList aria-label={translations.stepper[locale]} data-slot="stepper">
        {children}
      </WizardStepList>
      <MobileScrollButtons emblaApi={emblaApi} />
    </Wizard>
  );
};

const MobileScrollButtons = ({ emblaApi }: { emblaApi: UseEmblaCarouselType[1] }) => {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    if (!emblaApi) {
      return;
    }

    const handleSlidesInView = () => {
      setCanScrollLeft(emblaApi.canScrollPrev());
      setCanScrollRight(emblaApi.canScrollNext());
    };

    emblaApi.on('slidesInView', handleSlidesInView);

    return () => {
      emblaApi.off('slidesInView', handleSlidesInView);
    };
  }, [emblaApi]);

  return (
    <>
      <ScrollButton
        className="lg:hidden"
        direction="left"
        onClick={() => emblaApi?.scrollPrev()}
        isVisible={canScrollLeft}
        hasScrollingOccurred={false}
      />
      <ScrollButton
        className="lg:hidden"
        direction="right"
        isVisible={canScrollRight}
        onClick={() => emblaApi?.scrollNext()}
        hasScrollingOccurred={false}
      />
    </>
  );
};

type StepProps = Omit<WizardStepProps, 'children' | 'className' | 'style' | 'render'> & {
  children: ReactNode;
  /** The current progress of the step, between 0 and 100. Completed steps always show 100. */
  progress?: number;
};

const Step = ({ children, progress, ...restProps }: StepProps) => {
  return (
    <WizardStep {...restProps} data-slot="step">
      {({ isCurrent, isCompleted, stepNumber }) => (
        <StepContent
          isCurrent={isCurrent}
          isCompleted={isCompleted}
          stepNumber={stepNumber}
          progress={progress}
        >
          {children}
        </StepContent>
      )}
    </WizardStep>
  );
};

// A separate component, since the wizard state is only available once the steps are rendered,
// not while the wizard builds its collection of steps.
const StepContent = ({
  children,
  isCurrent,
  isCompleted,
  stepNumber,
  progress,
}: {
  children: ReactNode;
  isCurrent: boolean;
  isCompleted: boolean;
  stepNumber: number;
  progress?: number;
}) => {
  const isLastStep = stepNumber === use(WizardStateContext)?.collection.size;

  return (
    <>
      {isCurrent ? <Edit aria-hidden /> : isCompleted && <Check aria-hidden />}

      <span data-slot="step-label">{children}</span>

      {!isLastStep && (
        // Purely decorative, the step announces whether it is completed. A step is a tab, whose
        // children are presentational, so the progress bar must not be exposed on its own.
        <span aria-hidden className="contents">
          <ProgressBar
            aria-label={typeof children === 'string' ? children : undefined}
            // Make sure that if the step is completed, the progress value is 100%
            value={isCompleted ? 100 : progress}
          />
        </span>
      )}
    </>
  );
};

export {
  Step as UNSAFE_Step,
  Stepper as UNSAFE_Stepper,
  type StepperProps as UNSAFE_StepperProps,
  type StepProps as UNSAFE_StepProps,
};
