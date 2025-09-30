import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useSignupStore = create(
  persist(
    (set, get) => ({
      users: [],
      addUser: (user) => {
        const currentUsers = get().users;
        set({ users: [...currentUsers, user] });
      },
      updateUser: (id, partial) => {
        const updated = get().users.map((u) =>
          u.id === id ? { ...u, ...partial } : u
        );
        set({ users: updated });
      },
      removeUser: (id) => {
        const filtered = get().users.filter((u) => u.id !== id);
        set({ users: filtered });
      },
      reset: () => set({ users: [] }),
    }),
    {
      name: "uapp-auth-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ users: state.users }),
    }
  )
);
