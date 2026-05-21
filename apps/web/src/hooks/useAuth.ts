import { trpc } from "@/trpc";

export const useAuth = () => {
  const userInfoQuery = trpc.user.current.useQuery(undefined, {
    enabled: false,
    staleTime: 1000 * 2,
  });

  const getUserAuthInfo = async () => {
    if (userInfoQuery.data) {
      return userInfoQuery.data;
    }

    const data = await userInfoQuery.refetch();

    return data.data;
  };
  return {
    user: userInfoQuery.data,
    getUserAuthInfo,
  };
};

export type AuthContext = ReturnType<typeof useAuth>;
