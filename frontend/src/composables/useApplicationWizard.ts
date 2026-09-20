import { computed, reactive, ref } from 'vue';
import type { ActivityType } from '@/types/application';

export interface ApplicationWizardForm {
  droneId: string;
  activityType: ActivityType | '';
  description: string;
  flightDate: string;
  flightTimeFrom: string;
  flightTimeTo: string;
  maxAltitudeM: number;
  flightProvince: string;
  flightCity: string;
  teamMemberIds: string[];
}

export interface WizardStep {
  id: number;
  title: string;
  description?: string;
}

export interface WizardValidation {
  valid: boolean;
  message: string;
}

export interface WizardValidationDocument {
  id?: string;
  required?: boolean;
  uploaded?: boolean;
}

export interface WizardValidationContext {
  flightArea?: unknown | null;
  confirmed?: boolean;
  documents?: WizardValidationDocument[];
}

// ترتیب فعلی مراحل:
// ۱) اطلاعات متقاضی  ۲) مدارک  ۳) مشخصات پهپاد  ۴) هم‌تیمی‌ها
// ۵) محدوده پرواز  ۶) اطلاعات پرواز  ۷) بررسی و ارسال
const DEFAULT_STEPS: WizardStep[] = [
  {
    id: 1,
    title: 'اطلاعات متقاضی',
    description: 'مشخصات متقاضی',
  },
  {
    id: 2,
    title: 'مدارک',
    description: 'مدارک مورد نیاز',
  },
  {
    id: 3,
    title: 'مشخصات پهپاد',
    description: 'اطلاعات پهپاد',
  },
  {
    id: 4,
    title: 'هم‌تیمی‌ها',
    description: 'انتخاب هم‌تیمی (اختیاری)',
  },
  {
    id: 5,
    title: 'محدوده پرواز',
    description: 'تعیین محدوده',
  },
  {
    id: 6,
    title: 'اطلاعات پرواز',
    description: 'جزئیات پرواز',
  },
  {
    id: 7,
    title: 'بررسی و ارسال',
    description: 'تأیید نهایی',
  },
];

export function useApplicationWizard(
  initialForm?: Partial<ApplicationWizardForm>,
  customSteps?: WizardStep[],
) {
  const steps = customSteps?.length ? customSteps : DEFAULT_STEPS;

  const currentStep = ref(1);

  const form = reactive<ApplicationWizardForm>({
    droneId: '',
    activityType: '',
    description: '',
    flightDate: '',
    flightTimeFrom: '',
    flightTimeTo: '',
    maxAltitudeM: 100,
    flightProvince: '',
    flightCity: '',
    teamMemberIds: [],
    ...initialForm,
  });

  const errors = reactive<Record<string, string>>({});

  /* ---------------------------------------------------------------------- */
  /* Errors                                                                 */
  /* ---------------------------------------------------------------------- */

  function clearErrors() {
    Object.keys(errors).forEach((key) => {
      delete errors[key];
    });
  }

  function setError(field: string, message: string) {
    errors[field] = message;
  }

  function clearError(field: string) {
    delete errors[field];
  }

  /* ---------------------------------------------------------------------- */
  /* Validation                                                             */
  /* ---------------------------------------------------------------------- */

  function validateApplicantStep(): WizardValidation {
    return {
      valid: true,
      message: '',
    };
  }

  function validateDocumentsStep(context?: WizardValidationContext): WizardValidation {
    const documents = context?.documents ?? [];

    const missingRequired = documents.some(
      (document) => document.required !== false && !document.uploaded,
    );

    if (missingRequired) {
      const message = 'برای ادامه باید تمام مدارک الزامی را بارگذاری کنید.';

      setError('documents', message);

      return {
        valid: false,
        message,
      };
    }

    clearError('documents');

    return {
      valid: true,
      message: '',
    };
  }

  function validateDroneStep(): WizardValidation {
    clearError('droneId');

    if (!form.droneId) {
      const message = 'لطفاً پهپاد مورد نظر را انتخاب کنید.';

      setError('droneId', message);

      return {
        valid: false,
        message,
      };
    }

    return {
      valid: true,
      message: '',
    };
  }

  // هم‌تیمی‌ها اختیاری هستند؛ هیچ شرط الزامی‌ای برای عبور از این مرحله وجود ندارد.
  function validateTeammatesStep(): WizardValidation {
    clearError('teamMemberIds');

    return {
      valid: true,
      message: '',
    };
  }

  function validateFlightAreaStep(context?: WizardValidationContext): WizardValidation {
    clearError('flightProvince');
    clearError('flightCity');

    if (!form.flightProvince.trim()) {
      const message = 'لطفاً استان محل اجرای عملیات را وارد کنید.';
      setError('flightProvince', message);

      return {
        valid: false,
        message,
      };
    }

    if (!form.flightCity.trim()) {
      const message = 'لطفاً شهر محل اجرای عملیات را وارد کنید.';
      setError('flightCity', message);

      return {
        valid: false,
        message,
      };
    }

    if (!context?.flightArea) {
      const message = 'برای ادامه باید محدوده پرواز را روی نقشه مشخص کنید.';

      return {
        valid: false,
        message,
      };
    }

    return {
      valid: true,
      message: '',
    };
  }

  function validateFlightStep(): WizardValidation {
    clearError('activityType');
    clearError('flightDate');
    clearError('flightTimeFrom');
    clearError('flightTimeTo');
    clearError('maxAltitudeM');

    if (!form.activityType) {
      const message = 'لطفاً نوع فعالیت را انتخاب کنید.';

      setError('activityType', message);

      return {
        valid: false,
        message,
      };
    }

    if (!form.flightDate) {
      const message = 'لطفاً تاریخ پرواز را وارد کنید.';

      setError('flightDate', message);

      return {
        valid: false,
        message,
      };
    }

    if (!form.flightTimeFrom) {
      const message = 'لطفاً زمان شروع پرواز را وارد کنید.';

      setError('flightTimeFrom', message);

      return {
        valid: false,
        message,
      };
    }

    if (!form.flightTimeTo) {
      const message = 'لطفاً زمان پایان پرواز را وارد کنید.';

      setError('flightTimeTo', message);

      return {
        valid: false,
        message,
      };
    }

    if (form.flightTimeFrom && form.flightTimeTo && form.flightTimeFrom >= form.flightTimeTo) {
      const message = 'زمان پایان باید بعد از زمان شروع باشد.';

      setError('flightTimeTo', message);

      return {
        valid: false,
        message,
      };
    }

    if (!form.maxAltitudeM || form.maxAltitudeM <= 0) {
      const message = 'حداکثر ارتفاع باید بیشتر از صفر باشد.';

      setError('maxAltitudeM', message);

      return {
        valid: false,
        message,
      };
    }

    if (form.maxAltitudeM > 120) {
      const message = 'حداکثر ارتفاع نمی‌تواند بیشتر از ۱۲۰ متر باشد.';

      setError('maxAltitudeM', message);

      return {
        valid: false,
        message,
      };
    }

    return {
      valid: true,
      message: '',
    };
  }

  function validateReviewStep(context?: WizardValidationContext): WizardValidation {
    if (!context?.confirmed) {
      return {
        valid: false,
        message: 'لطفاً اطلاعات درخواست را بررسی و تأیید کنید.',
      };
    }

    return {
      valid: true,
      message: '',
    };
  }

  function validateStep(
    step = currentStep.value,
    context?: WizardValidationContext,
  ): WizardValidation {
    clearErrors();

    switch (step) {
      case 1:
        return validateApplicantStep();

      case 2:
        return validateDocumentsStep(context);

      case 3:
        return validateDroneStep();

      case 4:
        return validateTeammatesStep();

      case 5:
        return validateFlightAreaStep(context);

      case 6:
        return validateFlightStep();

      case 7:
        return validateReviewStep(context);

      default:
        return {
          valid: true,
          message: '',
        };
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Navigation                                                             */
  /* ---------------------------------------------------------------------- */

  function canGoToStep(step: number): boolean {
    return step >= 1 && step <= steps.length;
  }

  function goToStep(step: number, context?: WizardValidationContext): boolean {
    if (!canGoToStep(step)) {
      return false;
    }

    if (step > currentStep.value) {
      const validation = validateStep(currentStep.value, context);

      if (!validation.valid) {
        return false;
      }
    }

    currentStep.value = step;

    clearErrors();

    return true;
  }

  function nextStep(context?: WizardValidationContext): boolean {
    if (isLastStep.value) {
      return false;
    }

    const validation = validateStep(currentStep.value, context);

    if (!validation.valid) {
      return false;
    }

    currentStep.value += 1;

    clearErrors();

    return true;
  }

  function previousStep(): boolean {
    if (isFirstStep.value) {
      return false;
    }

    currentStep.value -= 1;

    clearErrors();

    return true;
  }

  /* ---------------------------------------------------------------------- */
  /* Form                                                                   */
  /* ---------------------------------------------------------------------- */

  function loadForm(newForm: Partial<ApplicationWizardForm>) {
    Object.assign(form, newForm);

    clearErrors();
  }

  function resetWizard(newForm?: Partial<ApplicationWizardForm>) {
    currentStep.value = 1;

    form.droneId = newForm?.droneId ?? '';

    form.activityType = newForm?.activityType ?? '';

    form.description = newForm?.description ?? '';

    form.flightDate = newForm?.flightDate ?? '';

    form.flightTimeFrom = newForm?.flightTimeFrom ?? '';

    form.flightTimeTo = newForm?.flightTimeTo ?? '';

    form.maxAltitudeM = newForm?.maxAltitudeM ?? 100;

    form.flightProvince = newForm?.flightProvince ?? '';

    form.flightCity = newForm?.flightCity ?? '';

    form.teamMemberIds = newForm?.teamMemberIds ?? [];

    clearErrors();
  }

  /* ---------------------------------------------------------------------- */
  /* Computed                                                               */
  /* ---------------------------------------------------------------------- */

  const isFirstStep = computed(() => currentStep.value === 1);

  const isLastStep = computed(() => currentStep.value === steps.length);

  const progress = computed(() => {
    if (steps.length <= 1) {
      return 100;
    }

    return Math.round(((currentStep.value - 1) / (steps.length - 1)) * 100);
  });

  const currentStepInfo = computed(() => steps.find((step) => step.id === currentStep.value));

  return {
    steps,

    currentStep,
    currentStepInfo,

    form,
    errors,

    isFirstStep,
    isLastStep,
    progress,

    validateStep,

    validateApplicantStep,
    validateDocumentsStep,
    validateDroneStep,
    validateTeammatesStep,
    validateFlightAreaStep,
    validateFlightStep,
    validateReviewStep,

    canGoToStep,
    goToStep,
    nextStep,
    previousStep,

    setError,
    clearError,
    clearErrors,

    resetWizard,
    loadForm,
  };
}
