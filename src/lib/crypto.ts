import { ed25519 } from '@noble/curves/ed25519';
import { bytesToHex, hexToBytes } from '@noble/curves/utils';

export interface SignParams {
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  body?: string;
  secretKeyHex: string;
}

export function signSideShiftRequest({
  method,
  path,
  body = '',
  secretKeyHex,
}: SignParams): Record<string, string> {
  try {
    const timestamp = Date.now().toString();
    const cleanSecret = secretKeyHex.trim();
    const privKeyBytes = hexToBytes(cleanSecret);
    const pubKeyBytes = ed25519.getPublicKey(privKeyBytes);
    const pubKeyHex = bytesToHex(pubKeyBytes);

    const message = new TextEncoder().encode(timestamp + method.toUpperCase() + path + body);
    const signatureBytes = ed25519.sign(message, privKeyBytes);
    const signatureHex = bytesToHex(signatureBytes);

    return {
      'x-sideshift-key': pubKeyHex,
      'x-sideshift-timestamp': timestamp,
      'x-sideshift-signature': signatureHex,
    };
  } catch (error) {
    console.error('[SideShift Crypto] Erro ao assinar requisição Ed25519:', error);
    return {};
  }
}
