import { useEffect, useState } from 'react';
import {
  isValidProfile,
  type PlayerProfile,
  type ResolvedProfile,
} from '@domain/player-profile/player-profile';
import { getAgeBucket } from '@domain/player-profile/age-bucket';

const STORAGE_KEY = 'michimoney:profile';
const MOCK_PROFILE: PlayerProfile = { nombre: 'Paul', edad: 12, genero: 'M' };

export function readProfileFromStorage(): PlayerProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readProfileFromUrl(): PlayerProfile | null {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('profile');
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw));
    return isValidProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function usePlayerProfile(): ResolvedProfile {
  const [profile] = useState<PlayerProfile>(() => {
    return readProfileFromUrl() ?? readProfileFromStorage() ?? MOCK_PROFILE;
  });

  useEffect(() => {
    function onUpdate(): void {
      window.location.reload();
    }
    window.addEventListener('michimoney:profile-updated', onUpdate);
    return () => window.removeEventListener('michimoney:profile-updated', onUpdate);
  }, []);

  return { ...profile, bucket: getAgeBucket(profile.edad) };
}
