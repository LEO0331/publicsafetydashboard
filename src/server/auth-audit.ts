let sink: () => void = () => {};
export function installInvalidSessionAudit(next: () => void) {
  sink = next;
}
export function emitInvalidSessionAudit() {
  try {
    sink();
  } catch {
    /* authentication must not depend on logging */
  }
}
