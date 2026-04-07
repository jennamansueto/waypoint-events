import { DigestEntry } from '../types';

// In-memory digest buffer — accumulated entries are flushed on a schedule
const digestBuffer: Map<string, DigestEntry[]> = new Map();

export function addToDigest(recipientId: string, entry: DigestEntry): void {
  const existing = digestBuffer.get(recipientId) || [];
  existing.push(entry);
  digestBuffer.set(recipientId, existing);
}

export function getDigestEntries(recipientId: string): DigestEntry[] {
  return digestBuffer.get(recipientId) || [];
}

export function flushDigest(recipientId: string): DigestEntry[] {
  const entries = digestBuffer.get(recipientId) || [];
  digestBuffer.delete(recipientId);
  return entries;
}

export function getAllDigestRecipients(): string[] {
  return Array.from(digestBuffer.keys());
}

export function clearAllDigests(): void {
  digestBuffer.clear();
}
