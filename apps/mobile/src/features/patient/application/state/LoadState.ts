/** State of one piece of data that loads on its own. The cause of an error is never shown nor kept. */
export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error' };
