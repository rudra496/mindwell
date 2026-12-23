export declare function isRecord(value: unknown): value is Record<string, unknown>;
export declare function isBoundedString(
  value: unknown,
  maxLength: number,
  allowEmpty?: boolean,
): value is string;
export declare function isEmailAddress(value: unknown): value is string;
export declare function hasOnlyKeys(
  value: Record<string, unknown>,
  allowedKeys: readonly string[],
): boolean;