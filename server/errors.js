export class InputError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.status = status;
  }
}

export function requireInput(valid, message) {
  if (!valid) throw new InputError(message);
}
