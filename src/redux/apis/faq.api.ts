import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { storage } from '../../hooks/useMMKVStorage';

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

// Create the FAQ API slice
export const faqApi = createApi({
  reducerPath: 'faqApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://13.233.246.102:3000',
    prepareHeaders: (headers) => {
      const token = storage.getString('accessToken');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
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
