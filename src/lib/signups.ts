// Law 29 wind-down: build with NEXT_PUBLIC_SIGNUPS_CLOSED=true once DoveWatch
// stops taking new funeral homes. Next inlines the value at build time.
export function signupsClosed(): boolean {
  return process.env.NEXT_PUBLIC_SIGNUPS_CLOSED === 'true';
}
