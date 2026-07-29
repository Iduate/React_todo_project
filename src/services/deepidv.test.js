import { createVerificationSession, checkVerificationStatus } from './deepidv';

describe('deepidv service', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('createVerificationSession sends POST request to deepidv API endpoint', async () => {
    const mockSession = { id: 'sess_123', status: 'pending' };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockSession,
    });

    const result = await createVerificationSession({ email: 'test@example.com' });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/v1/sessions'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          email: 'test@example.com',
          phone: undefined,
          first_name: undefined,
          last_name: undefined,
          workflow_id: undefined,
          external_id: undefined,
        }),
      })
    );
    expect(result).toEqual(mockSession);
  });

  test('checkVerificationStatus sends GET request to deepidv session endpoint', async () => {
    const mockSession = { id: 'sess_123', status: 'verified' };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockSession,
    });

    const result = await checkVerificationStatus('sess_123');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/v1/sessions/sess_123'),
      expect.objectContaining({
        method: 'GET',
      })
    );
    expect(result).toEqual(mockSession);
  });
});
