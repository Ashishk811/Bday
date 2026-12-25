import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { z } from 'zod';

const configSchema = z.object({
  title: z.string(),
  recipientName: z.string(),
  musicUrl: z.string().startsWith('/').nullable(),
});
const responseSchema = z.object({ success: z.literal(true), data: configSchema });

export type SiteConfig = z.infer<typeof configSchema>;

const envSchema = z.object({ VITE_API_BASE_URL: z.string().min(1).catch('/api') });
export const { VITE_API_BASE_URL: apiBaseUrl } = envSchema.parse(import.meta.env);

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: apiBaseUrl }),
  endpoints: (build) => ({
    getConfig: build.query<SiteConfig, void>({
      query: () => '/config',
      transformResponse: (response: unknown) => responseSchema.parse(response).data,
    }),
  }),
});

export const { useGetConfigQuery } = api;
