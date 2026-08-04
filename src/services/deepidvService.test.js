import {
  createVerificationSession,
  checkSessionStatus,
  processVerificationCallback,
} from './deepidvService';

describe('deepidvService', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
    delete process.env.REACT_APP_DEEPIDV_API_URL;
    delete process.env.REACT_APP_DEEPIDV_CLIENT_TOKEN;
    delete process.env.REACT_APP_DEEPIDV_WORKFLOW_ID;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('createVerificationSession sends POST request to default deepidv session endpoint', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 'test_sess_001', status: 'PENDING' }),
    });

    const result = await createVerificationSession({ email: 'test@example.com' });

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.deepidv.com/v1/sessions',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
    );
    expect(result).toEqual({ id: 'test_sess_001', status: 'PENDING' });
  });

  test('createVerificationSession uses environment variable overrides when supplied', async () => {
    process.env.REACT_APP_DEEPIDV_API_URL = 'https://custom.deepidv.com';
    process.env.REACT_APP_DEEPIDV_CLIENT_TOKEN = 'test_token_123';
    process.env.REACT_APP_DEEPIDV_WORKFLOW_ID = 'test_wf_999';

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 'test_sess_002', status: 'VERIFIED' }),
    });

    const result = await createVerificationSession({ email: 'custom@example.com' });

    expect(global.fetch).toHaveBeenCalledWith(
      'https://custom.deepidv.com/v1/sessions',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer test_token_123',
        },
        body: expect.stringContaining('"workflow_id":"test_wf_999"'),
      })
    );
    expect(result.status).toBe('VERIFIED');
  });

  test('checkSessionStatus fetches status for given session ID', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 'test_sess_100', status: 'VERIFIED' }),
    });

    const status = await checkSessionStatus('test_sess_100');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.deepidv.com/v1/sessions/test_sess_100',
      expect.objectContaining({
        method: 'GET',
      })
    );
    expect(status.status).toBe('VERIFIED');
  });

  test('processVerificationCallback normalizes status and invokes callback handler', () => {
    const onStatusChange = jest.fn();

    const normalized = processVerificationCallback(
      { id: 'test_sess_200', status: 'verified' },
      onStatusChange
    );

    expect(normalized).toBe('VERIFIED');
    expect(onStatusChange).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId: 'test_sess_200',
        status: 'VERIFIED',
      })
    );
  });
});
