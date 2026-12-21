import { ValidationError } from '../../errors';

export const assertFilled = (value: string | null | undefined, message: string): void => {
  if (!value?.trim()) {
    throw new ValidationError(message);
  }
};
