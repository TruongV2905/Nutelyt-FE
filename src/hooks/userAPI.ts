/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosError } from "axios";
import type { AxiosRequestConfig } from "axios";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  InfiniteData,
  QueryKey,
  UseInfiniteQueryOptions,
  UseMutationOptions,
  UseQueryOptions,
} from "@tanstack/react-query";
import api from "../configs/api";
import type { APIResponse, PageResponse } from "@/types/common.starter";

// result is `unknown` because the BE puts field-level validation errors here
// (e.g. ["code: Invalid data"]) instead of in `message` — see getApiErrorMessage.
export type ApiError = AxiosError<APIResponse<unknown>>;
type MutationMethod = "POST" | "PUT" | "PATCH" | "DELETE";
type Params = Record<string, any>;
type MutationPayload<TVariables> = {
  pathParams?: Params;
  data?: TVariables;
};

// The BE's GlobalExceptionHandler puts field-validation errors (e.g. from
// @Valid) in `result` as a string[] and leaves `message` generic ("Validation
// error"); business errors (GlobalException) put the real message in
// `message` with `result` empty. Prefer the field errors when present.
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;

  const data = error.response?.data as APIResponse<unknown> | undefined;
  const result = data?.result;
  if (Array.isArray(result) && result.length > 0 && result.every((item) => typeof item === "string")) {
    return result.join("; ");
  }

  return data?.message || fallback;
}

const toQueryKey = (key: string | QueryKey): QueryKey => {
  return Array.isArray(key) ? key : [key];
};

const resolveUrl = (url: string, params?: Params) => {
  if (!params) return { finalUrl: url, remainingParams: {} };

  const remainingParams = { ...params };
  let finalUrl = url;

  Object.keys(params).forEach((key) => {
    if (finalUrl.includes(`:${key}`)) {
      finalUrl = finalUrl.replace(
        `:${key}`,
        encodeURIComponent(String(params[key])),
      );

      delete remainingParams[key];
    }
  });

  return { finalUrl, remainingParams };
};

// 2. GET HOOK
export const createQueryHook = <TData = unknown>(
  queryKey: string | QueryKey,
  url: string,
) => {
  return function useCustomQuery(
    params?: Params,
    options?: Omit<
      UseQueryOptions<
        APIResponse<TData>,
        ApiError,
        APIResponse<TData>,
        QueryKey
      >,
      "queryKey" | "queryFn"
    >,
  ) {
    const baseKey = toQueryKey(queryKey);

    return useQuery<APIResponse<TData>, ApiError, APIResponse<TData>, QueryKey>(
      {
        queryKey: params ? [...baseKey, params] : baseKey,

        queryFn: async () => {
          const { finalUrl, remainingParams } = resolveUrl(url, params);

          const { data } = await api.get<APIResponse<TData>>(finalUrl, {
            params: remainingParams,
          });

          return {
            result: data.result,
            message: data.message,
            code: data.code,
            success: data.success,
          };
        },

        retry: 0,
        ...options,
      },
    );
  };
};

// 3. MUTATION HOOK

type CreateMutationHookConfig<TResponse, TVariables> = {
  url: string;
  method?: MutationMethod;
  queryKeyToInvalidate?: string | QueryKey | Array<string | QueryKey>;
  options?: Omit<
    UseMutationOptions<
      APIResponse<TResponse>,
      ApiError,
      MutationPayload<TVariables>,
      unknown
    >,
    "mutationFn"
  >;
};

export type MutationHook<TResponse, TVariables> = ReturnType<
  typeof createMutationHook<TResponse, TVariables>
>;

export const createMutationHook = <TResponse = unknown, TVariables = unknown>({
  url,
  method = "POST",
  queryKeyToInvalidate,
  options,
}: CreateMutationHookConfig<TResponse, TVariables>) => {
  return function useCustomMutation() {
    const queryClient = useQueryClient();

    return useMutation<
      APIResponse<TResponse>,
      ApiError,
      MutationPayload<TVariables>,
      unknown
    >({
      ...options,

      mutationFn: async ({ pathParams, data }) => {
        const { finalUrl, remainingParams } = resolveUrl(url, pathParams);
        const config: AxiosRequestConfig = {
          method,
          url: finalUrl,
          data,
          params: remainingParams,
        };
        const res = await api<APIResponse<TResponse>>(config);

        return {
          result: res.data.result,
          message: res.data.message,
          code: res.data.code,
          success: res.data.success,
        };
      },

      onSuccess: async (data, variables, onMutateResult, context) => {
        if (queryKeyToInvalidate) {
          const keys = Array.isArray(queryKeyToInvalidate)
            ? queryKeyToInvalidate
            : [queryKeyToInvalidate];

          await Promise.all(
            keys.map((key) =>
              queryClient.invalidateQueries({
                queryKey: toQueryKey(key),
                exact: false,
                refetchType: "all",
              }),
            ),
          );
        }

        options?.onSuccess?.(data, variables, onMutateResult, context);
      },

      onError: (error, variables, onMutateResult, context) => {
        options?.onError?.(error, variables, onMutateResult, context);
      },

      onSettled: (data, error, variables, onMutateResult, context) => {
        options?.onSettled?.(data, error, variables, onMutateResult, context);
      },
    });
  };
};

export const createInfiniteQueryHook = <TItem = unknown>(
  queryKey: string | QueryKey,
  url: string,
) => {
  return function useCustomInfiniteQuery(
    params?: Omit<Params, "page"> & {
      page?: number;
      size?: number;
      search?: string;
      sortBy?: string;
      direction?: "ASCENDING" | "DESCENDING";
    },
    options?: Omit<
      UseInfiniteQueryOptions<
        APIResponse<PageResponse<TItem>>,
        ApiError,
        InfiniteData<APIResponse<PageResponse<TItem>>>,
        QueryKey,
        number
      >,
      "queryKey" | "queryFn" | "initialPageParam" | "getNextPageParam"
    >,
  ) {
    const baseKey = toQueryKey(queryKey);

    const {
      page = 0,
      size = 20,
      search = "",
      sortBy = "createdAt",
      direction = "ASCENDING",
      ...restParams
    } = params ?? {};

    return useInfiniteQuery<
      APIResponse<PageResponse<TItem>>,
      ApiError,
      InfiniteData<APIResponse<PageResponse<TItem>>>,
      QueryKey,
      number
    >({
      queryKey: [
        ...baseKey,
        "infinite",
        {
          ...restParams,
          size,
          search,
          sortBy,
          direction,
        },
      ],

      initialPageParam: page,

      queryFn: async ({ pageParam }) => {
        const finalParams = {
          ...restParams,
          page: pageParam,
          size,
          search,
          sortBy,
          direction,
        };

        const { finalUrl, remainingParams } = resolveUrl(url, finalParams);

        const { data } = await api.get<APIResponse<PageResponse<TItem>>>(
          finalUrl,
          {
            params: remainingParams,
          },
        );

        return {
          result: data.result,
          message: data.message,
          code: data.code,
          success: data.success,
        };
      },

      getNextPageParam: (lastPage) => {
        const metadata = lastPage.result.metadata;

        const nextPage = metadata.page + 1;

        if (nextPage >= metadata.totalPages) {
          return undefined;
        }

        return nextPage;
      },

      retry: 0,
      ...options,
    });
  };
};
