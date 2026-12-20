export class LazyFirestoreError extends Error {
  public constructor(message?: string, options?: ErrorOptions) {
    super(`[@battis/lazy-firestore]${message ? `: ${message}` : ' '}`, options);
  }
}
