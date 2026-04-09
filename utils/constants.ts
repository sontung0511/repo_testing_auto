/**
 * Framework-wide constants.
 */

export const DEFAULT_TIMEOUT = 15_000;  // 15 s — standard element wait
export const SHORT_TIMEOUT   =  5_000;  //  5 s — quick existence check
export const LONG_TIMEOUT    = 30_000;  // 30 s — network / heavy operations
export const ANIMATION_PAUSE =    300;  // ms — post-animation settle delay
export const TYPE_PAUSE      =    100;  // ms — delay between keystrokes (if needed)

/** Maximum retries for a single flaky action before hard-failing. */
export const MAX_RETRIES = 3;
