// The visit's seed, scheme and palette for React, with no provider: a plain store read through useSyncExternalStore.
import { useSyncExternalStore } from 'react';
import { getSession, subscribe } from '../lib/session.ts';

export const useSession = () => useSyncExternalStore(subscribe, getSession);
