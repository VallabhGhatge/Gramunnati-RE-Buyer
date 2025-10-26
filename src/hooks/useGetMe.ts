import { useGetMeQuery } from '../redux/apis/auth.api';

export const useGetMe = () => {
  const { data, isLoading, error, refetch } = useGetMeQuery();

  return {
    userData: data?.r?.data,
    isLoading,
    error,
    refetch,
  };
};
