import { useGetMeQuery } from '../redux/apis/auth.api';

export const useGetMe = () => {
  const { data, isLoading, error, refetch } = useGetMeQuery(undefined, {
    refetchOnMountOrArgChange: true, // Always refetch when component mounts
  });

  return {
    userData: data?.r?.data,
    isLoading,
    error,
    refetch,
  };
};
