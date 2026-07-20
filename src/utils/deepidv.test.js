import { isDeepidvConfigured, createDeepidvSession, verifyIdentityDirect } from './deepidv';

describe('deepidv KYC utility', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test('should return false for isDeepidvConfigured when API key is missing', () => {
    delete process.env.REACT_APP_DEEPIDV_API_KEY;
    expect(isDeepidvConfigured()).toBe(false);
  });

  test('should return true for isDeepidvConfigured when API key is set', () => {
    process.env.REACT_APP_DEEPIDV_API_KEY = 'test-key-123';
    expect(isDeepidvConfigured()).toBe(true);
  });

  test('should fallback to simulation mode when API key is missing for session creation', async () => {
    delete process.env.REACT_APP_DEEPIDV_API_KEY;
    const applicant = {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      phone: '+15555551234'
    };

    const result = await createDeepidvSession(applicant);
    expect(result.success).toBe(true);
    expect(result.simulated).toBe(true);
    expect(result.session.applicant.first_name).toBe('Jane');
    expect(result.session.status).toBe('PENDING');
  });

  test('should fallback to simulation mode when API key is missing for direct verification', async () => {
    delete process.env.REACT_APP_DEEPIDV_API_KEY;
    const result = await verifyIdentityDirect('mock-doc', 'mock-selfie');
    expect(result.success).toBe(true);
    expect(result.simulated).toBe(true);
    expect(result.result.status).toBe('VERIFIED');
    expect(result.result.confidenceScore).toBeGreaterThan(0.9);
  });
});
