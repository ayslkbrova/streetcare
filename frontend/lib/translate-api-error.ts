type ErrorTranslator = (key: string) => string;

const API_ERROR_KEYS: Record<string, string> = {
  'Email already registered': 'emailAlreadyRegistered',
  'Injured animal report not found': 'injuredReportNotFound',
  'Invalid email or password': 'invalidCredentials',
  'Invalid or expired token': 'invalidOrExpiredToken',
  'Lost/found report not found': 'lostFoundReportNotFound',
  'Missing access token': 'missingAccessToken',
  'Passwords do not match': 'passwordsDoNotMatch',
  'Post not found': 'postNotFound',
  'Shelter not found': 'shelterNotFound',
  'User not found': 'userNotFound',
};

export function translateApiError(message: string, t: ErrorTranslator): string {
  const key =
    API_ERROR_KEYS[message] ??
    (message.startsWith('You can only modify your own ') ? 'forbidden' : undefined);
  return key ? t(key) : message;
}
