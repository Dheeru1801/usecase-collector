import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function countWords(value: string | null | undefined): number {
  const normalizedValue = value?.trim() ?? '';

  if (!normalizedValue) {
    return 0;
  }

  return normalizedValue.split(/\s+/).length;
}

export function maxWordsValidator(maxWords: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const wordCount = countWords(control.value);

    return wordCount > maxWords
      ? { maxWords: { actual: wordCount, max: maxWords } }
      : null;
  };
}
