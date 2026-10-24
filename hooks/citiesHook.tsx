import { useQuery } from '@tanstack/react-query';
import api from '../servicesSecure/api';

export interface City {
  id: number;
  name: string;
}

export const getCities = async (): Promise<City[]> => {
  const response = await api.get('/city');
  return response.data;
};

// Cities are static reference data for the lifetime of the running app.
export const useCities = () =>
  useQuery({
    queryKey: ['cities'],
    queryFn: getCities,
    staleTime: 'static',
  });
