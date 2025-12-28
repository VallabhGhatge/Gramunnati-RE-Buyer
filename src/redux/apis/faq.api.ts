import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { storage } from '../../hooks/useMMKVStorage';
import { triggerLogout } from '../../context/AuthContext';

// Types for FAQ API
interface RequestMetadata {
  trackingId: string;
}

interface BaseResponse {
  md: RequestMetadata;
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface FAQListResponse extends BaseResponse {
  r: {
    data: {
      meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
      data: FAQItem[];
    };
  };
}

// Helper to generate tracking ID
const generateTrackingId = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `${timestamp}-${random}`;
};

// Helper to get base request with tracking ID
const getBaseRequest = () => ({
  md: {
    trackingId: generateTrackingId(),
  },
});

// Base query configuration
const baseQuery = fetchBaseQuery({
  baseUrl: 'https://bedev-gramunnati.4mindia.com',
  prepareHeaders: (headers) => {
    const token = storage.getString('accessToken');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Custom base query with automatic logout on 401
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  
  // Check for 401 Unauthorized error
  if (result.error && result.error.status === 401) {
    console.log('🔴 401 Unauthorized (FAQ API) - Triggering logout');
    
    setTimeout(() => {
      triggerLogout();
    }, 100);
  }
  
  return result;
};

// Create the FAQ API slice
export const faqApi = createApi({
  reducerPath: 'faqApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['FAQ'],
  endpoints: (builder) => ({
    getFAQs: builder.query<FAQListResponse, { page?: number; limit?: number; sortOrder?: 'asc' | 'desc' }>({
      query: ({ page = 1, limit = 10, sortOrder = 'desc' }) => {
        const url = `/buyer/faq-list?sortOrder=${sortOrder}&page=${page}&limit=${limit}`;
        console.log('🔵 Get FAQs Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get FAQs Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get FAQs Error:', error);
        }
      },
      providesTags: ['FAQ'],
    }),
  }),
});

// Export hooks for usage in components
export const { 
  useGetFAQsQuery,
  useLazyGetFAQsQuery
} = faqApi;
