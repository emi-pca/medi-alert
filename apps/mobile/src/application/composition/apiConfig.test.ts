import { resolveApiBaseUrl } from './apiConfig';

describe('resolveApiBaseUrl', () => {
  it.each([
    ['http://localhost:3000', 'http://localhost:3000'],
    ['https://api.example.test/', 'https://api.example.test'],
    ['  https://api.example.test/v1//  ', 'https://api.example.test/v1'],
  ])('accepts %p', (value, expected) => {
    expect(resolveApiBaseUrl(value)).toBe(expected);
  });

  it.each([undefined, '', '   '])('rejects a missing value (%p)', (value) => {
    expect(() => resolveApiBaseUrl(value)).toThrow('EXPO_PUBLIC_API_URL is missing');
  });

  it.each(['localhost:3000/api', 'not a url', 'ftp://api.example.test'])('rejects %p as not http or https', (value) => {
    expect(() => resolveApiBaseUrl(value)).toThrow('must be an absolute http or https URL');
  });
});
