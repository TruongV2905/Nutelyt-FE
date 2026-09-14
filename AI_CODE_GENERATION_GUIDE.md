# NUTELYT-FE — Cấu trúc và nguyên tắc sinh code bằng AI

> Tài liệu này là nguồn quy ước chính khi yêu cầu AI tạo mới hoặc chỉnh sửa code cho project `nutelyt-fe`.
> AI phải đọc toàn bộ tài liệu này trước khi viết code và phải ưu tiên cấu trúc hiện có của project.

## 1. Bối cảnh kỹ thuật

- React 19 + Vite 8 + TypeScript 6.
- Tailwind CSS 4.
- shadcn/ui, style `radix-nova`, icon `lucide-react`.
- React Router DOM 7.
- TanStack Query 5 cho server state.
- Redux Toolkit + React Redux cho client/global state.
- redux-persist để lưu có chọn lọc state cần giữ sau khi tải lại trang.
- Axios cho HTTP client.
- Zod cho schema validate dữ liệu/form.
- React Toastify cho thông báo.
- Alias nội bộ: `@/*` trỏ tới `src/*`.

Không tự ý đổi framework, router, UI library, state manager hoặc HTTP client khi yêu cầu không nói rõ.

## 2. Cấu trúc thư mục chuẩn

```text
nutelyt-fe/
├── public/                       # Tài nguyên tĩnh không qua bundler
├── src/
│   ├── components/
│   │   ├── ui/                   # Component shadcn/ui; giữ cách sinh của shadcn
│   │   └── common/               # Component dùng chung của ứng dụng
│   ├── configs/
│   │   ├── api.ts                # Axios instance và interceptor
│   │   ├── queryclient.ts        # Một QueryClient duy nhất
│   │   └── router.tsx            # Cấu hình route cấp ứng dụng
│   ├── hooks/                    # Custom React hooks dùng chung
│   │   ├── useDebounce.ts
│   │   ├── useGetParam.ts
│   │   └── userAPI.ts            # Factory tạo TanStack Query hooks hiện có
│   ├── layouts/                  # Layout có Outlet: auth, public, dashboard...
│   ├── lib/
│   │   └── utils.ts              # Tiện ích nền của shadcn, ví dụ cn()
│   ├── models/                   # Hằng số/mô hình cấu hình: route, error code...
│   ├── pages/                    # Component cấp trang, được router sử dụng
│   ├── redux/
│   │   ├── features/             # Redux slice theo nghiệp vụ
│   │   ├── hooks.ts              # Typed useAppDispatch/useAppSelector
│   │   ├── rootReducer.ts        # Ghép các slice
│   │   └── store.ts              # Store, persist và exported types
│   ├── schemas/                  # Zod schema và type suy ra từ schema
│   ├── services/                 # Hàm HTTP thuần, không gọi React Hook
│   ├── types/                    # Type/interface dùng chung hoặc DTO API
│   ├── utils/                    # Hàm thuần, không có React Hook
│   │   ├── formatMoney.ts
│   │   ├── timeFeature.ts
│   │   └── uploadFile.ts
│   ├── App.tsx                   # Ghép các provider cấp ứng dụng
│   ├── index.css                 # Tailwind theme/global CSS
│   └── main.tsx                  # React entry point
├── components.json              # Cấu hình shadcn/ui
├── tsconfig.app.json
├── tsconfig.json
└── vite.config.ts
```

Khi một nghiệp vụ lớn dần, được phép nhóm theo feature nhưng phải nhất quán:

```text
src/features/<feature-name>/
├── components/
├── hooks/
├── services/
├── schemas/
├── types/
└── constants/
```

Chỉ tạo `features/<feature-name>` khi nghiệp vụ có nhiều file liên quan. Không tạo đồng thời hai bản của cùng một service/hook ở cả `src/features/...` và thư mục cấp root.

## 3. Trách nhiệm của từng tầng

| Tầng | Được làm | Không được làm |
| --- | --- | --- |
| `pages` | Ghép UI, gọi custom hooks, xử lý hành vi của trang | Gọi Axios trực tiếp, chứa business logic dài |
| `components` | Nhận props và hiển thị UI; state cục bộ nhỏ | Tự tạo API client, truy cập store bằng import trực tiếp |
| `hooks` | Ghép React hooks, TanStack Query, hành vi tái sử dụng | Được gọi trong điều kiện/vòng lặp/callback thường |
| `services` | Hàm bất đồng bộ thuần gọi `api`; khai báo endpoint | Gọi `useQuery`, `useMutation`, `useSelector` hoặc hook khác |
| `redux` | Client/global state cần chia sẻ; action/reducer/selectors | Lưu trùng server state đã do TanStack Query quản lý |
| `schemas` | Zod schema cho input/form/API boundary | Chứa component hoặc gọi API |
| `types` | DTO và type/interface dùng chung | Chứa runtime logic |
| `utils` | Hàm thuần, dễ test, không phụ thuộc React lifecycle | Đặt hàm bắt đầu bằng `use...` hoặc gọi React Hook |
| `configs` | Khởi tạo singleton và cấu hình hạ tầng | Chứa logic riêng của một trang |

## 4. Quy tắc import

1. Mọi import nội bộ từ `src` phải dùng alias `@/`.
2. Chỉ dùng đường dẫn tương đối cho file nằm cùng thư mục hoặc quan hệ rất gần trong cùng module.
3. Import type bằng `import type` khi chỉ sử dụng ở vị trí type.
4. Không tạo barrel file `index.ts` nếu nó gây circular dependency.
5. Không sửa alias hiện tại: `@/*` → `src/*`.

Đúng:

```ts
import { queryClient } from "@/configs/queryclient";
import type { User } from "@/types/user.type";
import userReducer from "./features/userSlice";
```

Không đúng:

```ts
import api from "../../../configs/api";
import { User } from "@/types/user.type"; // User chỉ được dùng làm type
```

## 5. Nguyên tắc bắt buộc khi dùng React Hook

### 5.1 Rules of Hooks

- Chỉ gọi hook ở top level của React function component hoặc custom hook.
- Không gọi hook trong `if`, vòng lặp, callback, event handler, `try/catch`, hoặc hàm thường.
- Custom hook phải bắt đầu bằng `use` và nằm trong `hooks/` hoặc `features/<feature>/hooks/`.
- Không gọi component như hàm thường; render bằng JSX.
- Dependency array của `useEffect`, `useMemo`, `useCallback` phải đầy đủ; không tắt ESLint để né cảnh báo nếu chưa chứng minh được lý do.
- Cleanup timer, event listener, subscription, WebSocket và AbortController trong hàm cleanup của `useEffect`.
- Không dùng `useEffect` để tính một giá trị có thể tính trực tiếp trong lúc render.
- Không dùng `useMemo`/`useCallback` theo thói quen; chỉ dùng khi có lý do về referential equality hoặc chi phí tính toán.
- Không tạo component hoặc custom hook bên trong một component khác.

Đúng:

```tsx
function UserPage() {
  const userQuery = useGetUserById({ id: 1 });

  if (userQuery.isLoading) return <p>Loading...</p>;
  return <p>{userQuery.data?.result.name}</p>;
}
```

Sai:

```tsx
function UserPage({ enabled }: { enabled: boolean }) {
  if (enabled) {
    const userQuery = useGetUserById({ id: 1 });
  }
}
```

Thay vào đó truyền `enabled` cho query:

```tsx
function UserPage({ enabled }: { enabled: boolean }) {
  const userQuery = useGetUserById(
    { id: 1 },
    { enabled },
  );
}
```

### 5.2 State phải đặt đúng nơi

- Dữ liệu chỉ dùng trong một component: `useState`/`useReducer` cục bộ.
- Dữ liệu từ backend: TanStack Query.
- Dữ liệu global phía client như phiên đăng nhập, theme hoặc wizard state: Redux Toolkit.
- Dữ liệu nằm trên URL như search, page, filter: React Router search params.
- Không copy `query.data` vào Redux hoặc local state nếu không có nhu cầu chỉnh sửa độc lập.
- Không persist loading state, error object, query cache hoặc dữ liệu nhạy cảm.

## 6. TanStack Query và API

### 6.1 Query key

- Query key phải là array ổn định và mô tả đầy đủ dữ liệu.
- Mọi biến mà `queryFn` sử dụng để lấy dữ liệu phải xuất hiện trong query key.
- Dùng cùng tiền tố cho list/detail để invalidate có chủ đích.

```ts
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: number) => [...userKeys.details(), id] as const,
};
```

Không dùng key mơ hồ như `["data"]`, không bỏ filter/page khỏi key, và không đưa object thay đổi không cần thiết vào key.

### 6.2 Query và mutation

- GET/read operation dùng `useQuery` hoặc `useInfiniteQuery`.
- POST/PUT/PATCH/DELETE thay đổi dữ liệu dùng `useMutation`.
- Chỉ dùng POST với `useQuery` nếu endpoint thực sự là read-only search và có lý do rõ ràng.
- `queryFn` và `mutationFn` phải trả về typed data, không trả `any`.
- Component không gọi `api.get/post/...` trực tiếp.
- Sau mutation thành công, invalidate đúng query key; không invalidate toàn bộ cache nếu không cần.
- UI xử lý đủ `isPending`/`isLoading`, `isError`, empty state và success state.
- Không tạo `new QueryClient()` trong component. Project chỉ dùng instance ở `src/configs/queryclient.ts`.

### 6.3 Factory hook hiện có

Project hiện có các factory trong `src/hooks/userAPI.ts`:

- `createQueryHook`
- `createMutationHook`
- `createPostQueryHook`
- `createInfiniteQueryHook`

Khi dùng factory:

- Export hook được tạo ở cấp module, không tạo factory bên trong component.
- Không gọi `createQueryHook`, `createMutationHook`, `createPostQueryHook` hoặc `createInfiniteQueryHook` trong component, callback, điều kiện hay vòng lặp.
- Tên hook cụ thể phải bắt đầu bằng `use`: `useGetUsers`, `useCreateUser`.
- Luôn truyền generic response/request cụ thể.
- Path params phải khớp token `:param` trong URL.
- Không dùng `any`; tạo type rõ ràng cho params và payload.
- Query key nhiều phần phải được giữ như một `QueryKey`; không nhầm một query key với danh sách nhiều query key.
- Với infinite query, `initialPageParam`, cách đánh số trang của backend và `getNextPageParam` phải cùng chuẩn 0-based hoặc 1-based.

```ts
export const useGetUserById = createQueryHook<User>(
  ["users", "detail"],
  "/users/:id",
);

export const useCreateUser = createMutationHook<User, CreateUserInput>({
  url: "/users",
  method: "POST",
  queryKeyToInvalidate: ["users"],
});
```

Nếu factory không diễn đạt đúng endpoint hoặc làm mất type safety, viết một custom hook TanStack Query riêng thay vì làm factory phức tạp hơn.

### 6.4 Axios

- Chỉ dùng Axios instance từ `@/configs/api`.
- Base URL đọc từ `import.meta.env.VITE_API_URL`.
- Không dùng `process.env` trong Vite.
- Không hard-code URL backend, token hoặc secret.
- Axios interceptor chỉ xử lý concern dùng chung như token/refresh/error normalization.
- Không đặt hook trong interceptor.
- Không tự đặt `Content-Type: multipart/form-data`; để trình duyệt tạo boundary khi gửi `FormData`.

## 7. Redux Toolkit và redux-persist

- Mỗi slice nằm trong `src/redux/features/` và export reducer mặc định.
- Key trong `combineReducers` là đường dẫn state chính thức, ví dụ `state.user`.
- State và payload phải có type; action dùng `PayloadAction<T>`.
- Component dùng typed hooks, không dùng `useDispatch`/`useSelector` thô.
- Không dispatch trực tiếp bằng `store.dispatch` từ component.
- Không lưu token ở hai nguồn khác nhau mà không xác định nguồn chuẩn.
- Chỉ persist field thật sự cần thiết bằng `whitelist`; tránh persist toàn bộ root state theo mặc định.
- Logout phải xóa Redux session, dữ liệu persist và credential/token tương ứng.

File typed hooks chuẩn cần có:

```ts
// src/redux/hooks.ts
import { useDispatch, useSelector } from "react-redux";
import type { TypedUseSelectorHook } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

Sử dụng:

```ts
const dispatch = useAppDispatch();
const currentUser = useAppSelector((state) => state.user.user);
```

## 8. TypeScript và Zod

- Không dùng `any`; nếu chưa biết kiểu, dùng `unknown` và thu hẹp kiểu.
- DTO request/response phải được khai báo rõ.
- Trạng thái hữu hạn dùng union hoặc enum phù hợp, không dùng `string` chung chung.
- Không khai báo cùng một type ở nhiều file.
- Tên file phải đúng chính tả: dùng `user.type.ts`, không tạo thêm import mới tới `uset.type.ts`.
- Form/input từ bên ngoài phải validate bằng Zod.
- Ưu tiên suy ra type từ schema để schema và type không lệch nhau.

```ts
import { z } from "zod";

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export type LoginInput = z.infer<typeof loginSchema>;
```

Phân biệt:

- `schemas`: kiểm tra dữ liệu ở runtime.
- `types`: chỉ tồn tại lúc compile.
- Không cho rằng TypeScript interface có thể validate dữ liệu backend lúc runtime.

## 9. Component, shadcn/ui và styling

- Component UI cơ sở lấy từ `src/components/ui` và import qua `@/components/ui/...`.
- Không sửa component shadcn gốc chỉ để phục vụ một màn hình; bọc nó trong component nghiệp vụ.
- Dùng utility `cn()` từ `@/lib/utils` để ghép class có điều kiện.
- Ưu tiên Tailwind class và token CSS hiện có; không thêm inline style nếu Tailwind biểu đạt được.
- Icon dùng `lucide-react`; không cài thêm icon library nếu không được yêu cầu.
- Component nhận props phải khai báo type.
- Page/component không vượt quá phạm vi hợp lý; tách component khi có logic/UI độc lập và tái sử dụng được.
- Giữ accessibility: label cho input, button thật cho hành động, alt cho ảnh, focus state và keyboard interaction.

## 10. Router và layout

- Route path lấy từ `src/models/routePath.ts`; không rải string path khắp source.
- Route component/page phải import bằng alias.
- Layout dùng `<Outlet />` cho route con.
- Authorization phải được thể hiện qua route guard/layout; không chỉ ẩn nút ở UI.
- Dùng `navigate`, `Link` hoặc `NavLink`; không dùng `window.location` cho điều hướng nội bộ.
- Search/filter/page nên nằm trong URL nếu người dùng cần bookmark, refresh hoặc share trạng thái.

## 11. Provider cấp ứng dụng

`App.tsx` hiện ghép các provider sau:

```text
QueryClientProvider
└── Redux Provider
    └── PersistGate
        ├── RouterProvider
        └── ToastContainer
```

Quy tắc:

- Không tạo lại `store`, `persistor`, `queryClient` hoặc `router` trong component.
- Không lồng thêm bản thứ hai của cùng provider ở page.
- Provider chỉ thêm tại `App.tsx` hoặc một entry provider chuyên dụng khi thật sự cần toàn app.

## 12. Quy tắc đặt tên

| Loại | Quy ước | Ví dụ |
| --- | --- | --- |
| Component/page | PascalCase | `UserProfile.tsx` |
| Custom hook | `use` + PascalCase/camelCase | `useCurrentUser.ts` |
| Slice | camelCase + `Slice` | `userSlice.ts` |
| Service | camelCase + `.service.ts` | `authentication.service.ts` |
| Schema | camelCase + `.schema.ts` | `login.schema.ts` |
| Type | PascalCase; file `.type.ts` | `User`, `user.type.ts` |
| Constant | UPPER_SNAKE_CASE | `MOBILE_BREAKPOINT` |
| Query-key factory | feature + `Keys` | `userKeys` |

Không tạo biến/tên file sai chính tả. Không đổi tên public API hiện có nếu chưa cập nhật toàn bộ nơi sử dụng.

## 13. Bảo mật và biến môi trường

- Client Vite chỉ truy cập biến bắt đầu bằng `VITE_` qua `import.meta.env`.
- Không đưa password, private key, database credential hoặc server secret vào frontend.
- Không log access token, refresh token hoặc dữ liệu nhạy cảm.
- Không coi dữ liệu trong Redux/localStorage là an toàn trước người dùng.
- Nếu dùng token trong localStorage theo kiến trúc hiện tại, phải xử lý logout/expired token nhất quán; không tự tạo thêm key token khác.
- File `.env` không được commit; chỉ commit `.env.example` không chứa secret.

## 14. Các bất biến kiến trúc AI phải giữ

Đây là các điều kiện bắt buộc. AI không được tự ý phá vỡ để hoàn thành nhanh một tính năng:

1. Project luôn là Vite client: dùng `import.meta.env.VITE_*`, không dùng `process.env` hoặc `NEXT_PUBLIC_*`.
2. Mọi API request đi qua Axios instance tại `src/configs/api.ts`; component không tự tạo Axios instance.
3. Chỉ có một `QueryClient`, một Redux `store`, một `persistor` và một `router` cấp ứng dụng.
4. Server state thuộc TanStack Query; Redux không lưu bản sao của query data.
5. React Hook chỉ nằm trong component hoặc custom hook; `services`, `types`, `schemas`, `models` và `utils` không gọi hook.
6. Hook factory chỉ được gọi ở module scope để tạo một custom hook có tên bắt đầu bằng `use`.
7. Component không gọi service/Axios trong `useEffect` để mô phỏng query; phải dùng TanStack Query hook.
8. Query key phải bao gồm toàn bộ tham số làm thay đổi response; mutation chỉ invalidate các key liên quan.
9. Redux component access phải đi qua typed hooks; không import và gọi `store.getState()` trực tiếp trong UI.
10. Redux Persist chỉ lưu slice/field được chủ động chọn; không persist loading, error, query cache hoặc object không serializable.
11. Token đăng nhập phải có một nguồn chuẩn duy nhất; login, interceptor, rehydrate và logout phải dùng cùng nguồn đó.
12. `src/lib/utils.ts` là cổng import `cn()` duy nhất cho component: dùng `@/lib/utils`, không import package `cn` trực tiếp.
13. UI base dùng shadcn/Radix hiện có; icon dùng `lucide-react`; không cài thêm bộ UI/icon khác nếu không được yêu cầu.
14. Không tạo type trùng tên ở nhiều nơi; request DTO, response DTO và form input phải được phân biệt rõ.
15. Không tạo file giả, hàm stub hoặc dữ liệu mock để che lỗi import nếu người dùng không yêu cầu mock.
16. Không vô hiệu hóa ESLint/TypeScript bằng comment chỉ để code vượt kiểm tra.
17. Không thay đổi public API, route, response shape hoặc tên Redux state ngoài phạm vi yêu cầu.
18. Nếu source thực tế và tài liệu này khác nhau, AI phải dừng ở điểm khác biệt, đọc các file liên quan và nêu giả định trước khi sửa.

## 15. Quy trình AI phải làm trước khi sửa/sinh code

1. Đọc `package.json`, cấu trúc `src`, file liên quan và các type đang dùng.
2. Tìm implementation tương tự trước khi tạo file mới.
3. Xác định dữ liệu là local state, URL state, Redux state hay server state.
4. Xác định rõ request type, response type, error type và query key.
5. Giữ alias `@/`, quy ước tên và ranh giới tầng trong tài liệu này.
6. Không xóa code người dùng, không đổi API, không đổi cấu trúc ngoài phạm vi yêu cầu.
7. Không cài package mới nếu thư viện hiện có đã giải quyết được yêu cầu.
8. Nếu cần thêm dependency, phải giải thích dependency dùng ở đâu và kiểm tra package đã tồn tại hay chưa.
9. Sau khi sửa, chạy tối thiểu:

```bash
npm run lint
npm run build
```

10. Không tuyên bố hoàn thành nếu lint/build còn lỗi do phần code vừa sửa.
11. Nếu project có lỗi tồn tại từ trước, phải phân biệt rõ lỗi cũ và lỗi do thay đổi mới.
12. Cuối câu trả lời phải liệt kê file đã tạo/sửa, hành vi thay đổi và kết quả kiểm tra.

## 16. Checklist tự kiểm tra code được sinh

- [ ] File nằm đúng thư mục và đúng tên.
- [ ] Import nội bộ dùng `@/`.
- [ ] Không có `any`, import thừa hoặc biến không dùng.
- [ ] Không vi phạm Rules of Hooks.
- [ ] Không gọi hook factory trong component hoặc callback.
- [ ] Hook có cleanup và dependency đầy đủ khi cần.
- [ ] Không gọi API trực tiếp trong component.
- [ ] Server state dùng TanStack Query, không copy vào Redux.
- [ ] Query key chứa đủ tham số ảnh hưởng dữ liệu.
- [ ] Mutation invalidate đúng key.
- [ ] Infinite query thống nhất cách đánh số trang với backend.
- [ ] Redux dùng typed hooks và chỉ chứa client/global state.
- [ ] Input bên ngoài có schema validate khi cần.
- [ ] Không dùng `process.env` hoặc biến `NEXT_PUBLIC_*` trong Vite.
- [ ] Không hard-code URL, token hoặc secret.
- [ ] UI dùng shadcn/Tailwind/lucide theo hệ thống hiện tại.
- [ ] Có loading, error, empty và success state phù hợp.
- [ ] `npm run lint` và `npm run build` đạt sau thay đổi.

## 17. Prompt mẫu để đưa cho AI

```text
Bạn đang làm việc trong project nutelyt-fe.

BẮT BUỘC:
1. Đọc và tuân thủ toàn bộ file AI_CODE_GENERATION_GUIDE.md trước khi sửa code.
2. Đọc source hiện tại liên quan trước khi tạo file mới.
3. Giữ nguyên React + Vite + TypeScript, shadcn/ui, TanStack Query,
   Redux Toolkit, redux-persist, Axios, Zod và React Router hiện có.
4. Mọi import nội bộ dùng alias @/.
5. Tuân thủ Rules of Hooks; không gọi hook có điều kiện và không đặt hook trong utils/services.
6. Server state dùng TanStack Query; client/global state mới dùng Redux.
7. Các factory hook chỉ được gọi ở module scope; hook được tạo phải bắt đầu bằng use.
8. Không dùng any, không hard-code secret/URL, không dùng process.env trong Vite.
9. Không sửa hoặc xóa phần ngoài phạm vi yêu cầu.
10. Không tắt ESLint/TypeScript để che lỗi.
11. Chạy npm run lint và npm run build sau khi hoàn thành.
12. Liệt kê file đã tạo/sửa, lý do và kết quả kiểm tra.

Yêu cầu cần thực hiện:
[DÁN YÊU CẦU Ở ĐÂY]
```

---

Tài liệu được xây dựng từ cấu trúc thực tế của file source `nutelyt-fe` đã cung cấp. Khi kiến trúc hoặc dependency thay đổi, phải cập nhật tài liệu này cùng lúc.
