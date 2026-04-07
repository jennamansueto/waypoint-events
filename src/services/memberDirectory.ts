import { MemberInfo } from '../types';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001';

// Cache member info to avoid repeated lookups
const memberCache = new Map<string, MemberInfo>();

export async function getMember(memberId: string): Promise<MemberInfo | null> {
  if (memberCache.has(memberId)) {
    return memberCache.get(memberId)!;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/members/${memberId}`, {
      headers: { Authorization: 'Bearer internal-service-token' },
    });

    if (!response.ok) return null;

    const { data } = (await response.json()) as { data: MemberInfo };
    memberCache.set(memberId, data);
    return data;
  } catch {
    console.error(`[MemberDirectory] Failed to fetch member ${memberId}`);
    return null;
  }
}

export async function getTeamMembers(teamId: string): Promise<MemberInfo[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/members?team_id=${teamId}`, {
      headers: { Authorization: 'Bearer internal-service-token' },
    });

    if (!response.ok) return [];

    const { data } = (await response.json()) as { data: MemberInfo[] };
    return data;
  } catch {
    console.error(`[MemberDirectory] Failed to fetch team ${teamId}`);
    return [];
  }
}

export function clearCache(): void {
  memberCache.clear();
}
