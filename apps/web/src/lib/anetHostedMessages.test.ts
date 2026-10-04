import { describe, expect, it } from 'vitest';
import { isFromHostedFrame, parseHostedMessage } from './anetHostedMessages';

describe('parseHostedMessage', () => {
  it('parses resize messages', () => {
    expect(parseHostedMessage('action=resizeWindow&width=698&height=697')).toEqual({
      action: 'resizeWindow',
      width: 698,
      height: 697,
    });
  });

  it('parses cancel and successfulSave, including the hash form', () => {
    expect(parseHostedMessage('action=cancel')).toEqual({ action: 'cancel' });
    expect(parseHostedMessage('#action=successfulSave')).toEqual({ action: 'successfulSave' });
  });

  it('keeps only allowlisted identifiers from a transaction response', () => {
    const response = JSON.stringify({
      transId: '60123456789',
      responseCode: '1',
      refId: 'ref123',
      accountNumber: 'XXXX1111',
      messages: { message: [{ text: 'This transaction has been approved & settled.' }] },
    });
    expect(parseHostedMessage(`action=transactResponse&response=${response}`)).toEqual({
      action: 'transactResponse',
      transId: '60123456789',
      responseCode: '1',
      refId: 'ref123',
    });
  });

  it('handles URL-encoded transaction responses', () => {
    const response = encodeURIComponent(JSON.stringify({ transId: '42', responseCode: '2' }));
    expect(parseHostedMessage(`action=transactResponse&response=${response}`)).toMatchObject({
      transId: '42',
      responseCode: '2',
    });
  });

  it('drops invalid identifiers instead of trusting them', () => {
    const response = JSON.stringify({ transId: '0', responseCode: '9', refId: '<script>' });
    expect(parseHostedMessage(`action=transactResponse&response=${response}`)).toEqual({
      action: 'transactResponse',
      transId: undefined,
      responseCode: undefined,
      refId: undefined,
    });
  });

  it('rejects non-string, JSON, and unknown actions', () => {
    expect(parseHostedMessage({ action: 'cancel' })).toBeNull();
    expect(parseHostedMessage('{"action":"cancel"}')).toBeNull();
    expect(parseHostedMessage('action=somethingElse')).toBeNull();
    expect(parseHostedMessage('')).toBeNull();
  });
});

describe('isFromHostedFrame', () => {
  const frameWindow = { parent: null } as unknown as Window;
  const frame = { contentWindow: frameWindow } as HTMLIFrameElement;
  const communicator = { parent: frameWindow } as unknown as Window;
  const origin = 'https://toolbox.example';

  it('accepts messages from a communicator nested in our frame', () => {
    expect(isFromHostedFrame({ origin, source: communicator }, [frame], origin)).toBe(true);
  });

  it('rejects other origins, unrelated windows, and missing frames', () => {
    expect(isFromHostedFrame({ origin: 'https://evil.example', source: communicator }, [frame], origin)).toBe(false);
    expect(isFromHostedFrame({ origin, source: { parent: {} } as unknown as Window }, [frame], origin)).toBe(false);
    expect(isFromHostedFrame({ origin, source: communicator }, [null], origin)).toBe(false);
  });
});
