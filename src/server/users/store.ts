import type { UserRecord } from './seed';

export interface UserStore {
  findById(id: string): UserRecord | undefined;
  findByEmail(email: string): UserRecord | undefined;
  all(): UserRecord[];
}

export function createUserStore(users: UserRecord[]): UserStore {
  return {
    findById: (id) => users.find((user) => user.id === id),
    findByEmail: (email) => users.find((user) => user.email === email.trim().toLowerCase()),
    all: () => [...users],
  };
}
