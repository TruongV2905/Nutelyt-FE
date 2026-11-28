# Admin Dashboard & Chart API — Hướng dẫn tích hợp FE

Tài liệu này mô tả các API phục vụ màn hình **Admin Dashboard** (KPI tổng quan, biểu đồ tần suất sử dụng của từng user, biểu đồ doanh thu và bảng đơn hàng đã thanh toán) để FE tích hợp trực tiếp vào các thư viện chart (Recharts, Chart.js, ECharts, ApexCharts...).

---

## 1. Quy ước chung

- **Base URL**: `/api`
- **Authentication**:

```http
Authorization: Bearer <ADMIN_ACCESS_TOKEN>
```

- **Quyền truy cập**: Tất cả endpoint `/api/admin/**` yêu cầu tài khoản ở trạng thái `ACTIVE` và có `role = ADMIN`.
- **Múi giờ thống kê**: Tất cả mốc ngày/giờ trên biểu đồ và ranh giới kỳ (`DAY`, `MONTH`, `YEAR`) đều tính theo `Asia/Ho_Chi_Minh` (`UTC+7`).
- **Response Wrapper chuẩn**:

```ts
export type APIResponse<T> = {
  code: number;
  success: boolean;
  message: string;
  result?: T;
};

export type PageMetadata = {
  page: number;
  size: number;
  currentElements: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
};

export type PageResponse<T> = {
  data: T[];
  metadata: PageMetadata;
};
```

> Lưu ý: Các field có giá trị `null` trong `APIResponse`, `PageResponse`, `Metadata` có thể bị lược bỏ khi serialize JSON (`@JsonInclude(NON_NULL)`).

---

## 2. Bản đồ nhanh: API → Loại biểu đồ trên FE

| Mục tiêu hiển thị trên FE | Endpoint | Trường dữ liệu sử dụng | Loại biểu đồ gợi ý |
|---|---|---|---|
| Tần suất hoạt động theo ngày (7–90 ngày) | `GET /api/admin/users/{id}?days=30` | `result.usageChart.dailySeries` | Stacked Bar / Line / Area Chart |
| Mức độ sử dụng AI & Token theo ngày | `GET /api/admin/users/{id}?days=30` | `result.usageChart.dailySeries` (`aiGenerations`, `aiTokens`) | Dual-Axis Line / Composed Chart |
| Thói quen dùng app theo thứ trong tuần | `GET /api/admin/users/{id}?days=30` | `result.usageChart.weekdaySeries` | Bar / Stacked Bar Chart (`T2` → `CN`) |
| Khung giờ hoạt động cao điểm trong ngày | `GET /api/admin/users/{id}?days=30` | `result.usageChart.hourlySeries` | Bar Chart / 24h Heatmap (`00:00` → `23:00`) |
| Tỷ trọng sử dụng các tính năng | `GET /api/admin/users/{id}?days=30` | `result.usageChart.featureBreakdown` | Pie / Donut Chart |
| KPI tần suất app, AI chat, gói membership của user | `GET /api/admin/users/{id}?days=30` | `result.membership`, `result.appUsage`, `result.aiChatUsage` | KPI Stat Cards |
| KPI doanh thu & số đơn PAID theo ngày/tháng/năm | `GET /api/admin/revenue` | `result.totalRevenue`, `result.paidOrders` | KPI Cards (hoặc gọi nhiều kỳ để vẽ Bar/Line) |
| Chi tiết giao dịch & cơ cấu gói PREMIUM | `GET /api/admin/revenue/orders` | `result.data[]` (`planCode`, `amount`, `paidAt`) | Table + Donut theo `planCode` |
| Chọn user & đếm tổng user theo trạng thái/role | `GET /api/admin/users` | `result.data[]`, `result.metadata.totalElements` | User Table + KPI Count Cards |

---

## 3. API Biểu đồ Tần suất Sử dụng User (User Detail & `usageChart`)

### Endpoint

```http
GET /api/admin/users/{id}?days=30
Authorization: Bearer <ADMIN_ACCESS_TOKEN>
```

### Tham số

| Vị trí | Tên | Kiểu | Bắt buộc | Mặc định | Ràng buộc |
|---|---|---|---:|---|---|
| Path | `id` | `UUID` | Có | — | UUID hợp lệ của tài khoản |
| Query | `days` | `number` (int) | Không | `30` | Trong khoảng `1` – `90` |

### TypeScript Types

```ts
export type Gender = "MALE" | "FEMALE" | "OTHER";
export type Role = "CLIENT" | "ADMIN";
export type UserStatus = "ACTIVE" | "INACTIVE" | "BANNED";
export type MembershipPlanCode = "BASIC" | "PREMIUM_MONTHLY" | "PREMIUM_YEARLY";

export type FeatureCode =
  | "AI_CHAT"
  | "MEAL_LOG"
  | "FOOD_ANALYSIS"
  | "RECIPE_ADJUSTMENT";

export type DailyUsagePoint = {
  date: string;              // "YYYY-MM-DD"
  label: string;             // "dd/MM", vd: "21/09"
  dayOfWeek: string;         // "MONDAY" .. "SUNDAY"
  chatMessages: number;      // số tin nhắn USER gửi
  mealLogs: number;          // số bữa ăn đã log
  foodAnalyses: number;      // số lần phân tích món ăn
  recipeAdjustments: number; // số lần điều chỉnh công thức
  aiGenerations: number;     // số lượt gọi AI generation
  aiTokens: number;          // tổng token AI tiêu thụ trong ngày
  totalActivities: number;   // = chatMessages + mealLogs + foodAnalyses + recipeAdjustments
};

export type WeekdayUsagePoint = {
  dayOfWeek: string;         // "MONDAY" .. "SUNDAY"
  label: string;             // "T2", "T3", "T4", "T5", "T6", "T7", "CN"
  chatMessages: number;
  mealLogs: number;
  foodAnalyses: number;
  recipeAdjustments: number;
  totalActivities: number;
};

export type HourlyUsagePoint = {
  hour: number;              // 0 .. 23 (theo Asia/Ho_Chi_Minh)
  label: string;             // "00:00" .. "23:00"
  chatMessages: number;
  totalActivities: number;
};

export type FeatureBreakdownPoint = {
  feature: FeatureCode;
  label: string;             // "AI Chat" | "Nhật ký bữa ăn" | "Phân tích món ăn" | "Điều chỉnh công thức"
  count: number;
  percentage: number;        // 0.0 .. 100.0 (làm tròn 2 chữ số thập phân)
};

export type AdminUserDetailResponse = {
  id: string;
  code: string | null;
  email: string;
  phone: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  gender: Gender | null;
  dateOfBirth: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
  membership: {
    currentPlan: MembershipPlanCode;
    dailyAiLimit: number;            // BASIC=5, PREMIUM_MONTHLY=50, PREMIUM_YEARLY=100
    subscriptionStartedAt: string | null;
    subscriptionExpiresAt: string | null;
    totalPaidOrders: number;
    totalSpentVnd: number;
  };
  appUsage: {
    windowDays: number;
    fromDate: string;
    toDate: string;
    timezone: string;                // "Asia/Ho_Chi_Minh"
    activeDaysInWindow: number;
    activeDaysLast7Days: number;
    totalActivitiesInWindow: number;
    averageActivitiesPerActiveDay: number;
    averageActiveDaysPerWeek: number;
    lastActiveAt: string | null;
    totalMealLogs: number;
    mealLogsInWindow: number;
    totalFoodAnalyses: number;
    foodAnalysesInWindow: number;
    totalRecipeAdjustments: number;
    recipeAdjustmentsInWindow: number;
  };
  aiChatUsage: {
    totalConversations: number;
    conversationsInWindow: number;
    totalUserMessages: number;
    userMessagesInWindow: number;
    userMessagesToday: number;
    totalAssistantMessages: number;
    chatActiveDaysInWindow: number;
    averageUserMessagesPerChatDay: number;
    lastChatAt: string | null;
    totalAiGenerations: number;
    aiGenerationsInWindow: number;
    totalAiTokens: number;
    aiTokensInWindow: number;
  };
  usageChart: {
    windowDays: number;
    fromDate: string;
    toDate: string;
    timezone: string;
    dailySeries: DailyUsagePoint[];
    weekdaySeries: WeekdayUsagePoint[];
    hourlySeries: HourlyUsagePoint[];
    featureBreakdown: FeatureBreakdownPoint[];
  };
};
```

### Ví dụ Response `200 OK` (rút gọn mảng để minh họa)

```json
{
  "code": 200,
  "success": true,
  "message": "get user detail successfully",
  "result": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "code": "CLI-999",
    "email": "active@example.com",
    "fullName": "Active User",
    "role": "CLIENT",
    "status": "ACTIVE",
    "membership": {
      "currentPlan": "PREMIUM_YEARLY",
      "dailyAiLimit": 100,
      "subscriptionStartedAt": "2026-09-20T17:00:00Z",
      "subscriptionExpiresAt": "2027-09-20T17:00:00Z",
      "totalPaidOrders": 1,
      "totalSpentVnd": 590000
    },
    "appUsage": {
      "windowDays": 7,
      "fromDate": "2026-09-15",
      "toDate": "2026-09-21",
      "timezone": "Asia/Ho_Chi_Minh",
      "activeDaysInWindow": 2,
      "activeDaysLast7Days": 2,
      "totalActivitiesInWindow": 5,
      "averageActivitiesPerActiveDay": 2.5,
      "averageActiveDaysPerWeek": 2.0,
      "lastActiveAt": "2026-09-20T17:31:00Z",
      "totalMealLogs": 5,
      "mealLogsInWindow": 1,
      "totalFoodAnalyses": 8,
      "foodAnalysesInWindow": 1,
      "totalRecipeAdjustments": 1,
      "recipeAdjustmentsInWindow": 0
    },
    "aiChatUsage": {
      "totalConversations": 4,
      "conversationsInWindow": 2,
      "totalUserMessages": 12,
      "userMessagesInWindow": 3,
      "userMessagesToday": 2,
      "totalAssistantMessages": 12,
      "chatActiveDaysInWindow": 2,
      "averageUserMessagesPerChatDay": 1.5,
      "lastChatAt": "2026-09-20T17:31:00Z",
      "totalAiGenerations": 15,
      "aiGenerationsInWindow": 2,
      "totalAiTokens": 4500,
      "aiTokensInWindow": 1200
    },
    "usageChart": {
      "windowDays": 7,
      "fromDate": "2026-09-15",
      "toDate": "2026-09-21",
      "timezone": "Asia/Ho_Chi_Minh",
      "dailySeries": [
        {
          "date": "2026-09-20",
          "label": "20/09",
          "dayOfWeek": "SUNDAY",
          "chatMessages": 1,
          "mealLogs": 1,
          "foodAnalyses": 0,
          "recipeAdjustments": 0,
          "aiGenerations": 1,
          "aiTokens": 500,
          "totalActivities": 2
        },
        {
          "date": "2026-09-21",
          "label": "21/09",
          "dayOfWeek": "MONDAY",
          "chatMessages": 2,
          "mealLogs": 0,
          "foodAnalyses": 1,
          "recipeAdjustments": 0,
          "aiGenerations": 1,
          "aiTokens": 700,
          "totalActivities": 3
        }
      ],
      "weekdaySeries": [
        {
          "dayOfWeek": "MONDAY",
          "label": "T2",
          "chatMessages": 2,
          "mealLogs": 0,
          "foodAnalyses": 1,
          "recipeAdjustments": 0,
          "totalActivities": 3
        }
      ],
      "hourlySeries": [
        {
          "hour": 0,
          "label": "00:00",
          "chatMessages": 2,
          "totalActivities": 3
        }
      ],
      "featureBreakdown": [
        { "feature": "AI_CHAT", "label": "AI Chat", "count": 3, "percentage": 60.0 },
        { "feature": "MEAL_LOG", "label": "Nhật ký bữa ăn", "count": 1, "percentage": 20.0 },
        { "feature": "FOOD_ANALYSIS", "label": "Phân tích món ăn", "count": 1, "percentage": 20.0 },
        { "feature": "RECIPE_ADJUSTMENT", "label": "Điều chỉnh công thức", "count": 0, "percentage": 0.0 }
      ]
    }
  }
}
```

### Hướng dẫn map dữ liệu sang từng biểu đồ

1. **Biểu đồ cột chồng / đường theo ngày (`dailySeries`)**:
   - Backend **luôn trả đủ `days` phần tử** liên tiếp từ `fromDate` đến `toDate` (ngày không có dữ liệu có giá trị `0`), FE không cần tự điền ngày trống.
   - Trục X: `label` (`"dd/MM"`). Tooltip nên hiển thị thêm `date` và `dayOfWeek`.
   - Các series đề xuất:
     - `chatMessages`: AI Chat
     - `mealLogs`: Nhật ký bữa ăn
     - `foodAnalyses`: Phân tích món ăn
     - `recipeAdjustments`: Điều chỉnh công thức
   - Đường tổng (Line overlay hoặc tooltip): `totalActivities`.
2. **Biểu đồ AI Generations & Tokens (`dailySeries`)**:
   - Trục X: `label`.
   - Trục Y trái: `aiGenerations` (số lượt).
   - Trục Y phải: `aiTokens` (lượng token).
3. **Biểu đồ theo thứ trong tuần (`weekdaySeries`)**:
   - Luôn có đúng **7 phần tử** theo thứ tự cố định `MONDAY` (`T2`) → `SUNDAY` (`CN`).
   - Trục X: `label` (`T2..CN`). Trục Y: `totalActivities` hoặc 4 cột chồng theo tính năng.
4. **Biểu đồ theo khung giờ (`hourlySeries`)**:
   - Luôn có đúng **24 phần tử** từ `hour: 0` (`"00:00"`) đến `hour: 23` (`"23:00"`) theo giờ Việt Nam.
   - Trục X: `label`. Trục Y: `totalActivities` và `chatMessages`.
5. **Biểu đồ tròn / Donut tỷ trọng tính năng (`featureBreakdown`)**:
   - Luôn có đúng **4 phần tử**: `AI_CHAT`, `MEAL_LOG`, `FOOD_ANALYSIS`, `RECIPE_ADJUSTMENT`.
   - Nếu user chưa có hoạt động nào trong kỳ (`totalActivitiesInWindow === 0`), cả 4 mục đều có `count: 0` và `percentage: 0.0`. FE nên kiểm tra tổng `count === 0` để hiển thị trạng thái "Chưa có dữ liệu" thay vì vẽ donut trống.

---

## 4. API Doanh thu & Đơn hàng đã thanh toán

### 4.1. Tổng doanh thu theo kỳ (KPI)

```http
GET /api/admin/revenue?period=MONTH&date=2026-09-20
Authorization: Bearer <ADMIN_ACCESS_TOKEN>
```

#### Query parameters

| Query | Kiểu | Bắt buộc | Mặc định | Giá trị hợp lệ |
|---|---|---:|---|---|
| `period` | `string` | Không | `DAY` | `DAY`, `MONTH`, `YEAR` |
| `date` | `string` | Không | Ngày hiện tại ở VN | `YYYY-MM-DD`, năm `2000`–`9998` |

#### Response `200 OK`

```ts
export type RevenuePeriod = "DAY" | "MONTH" | "YEAR";

export type RevenueResponse = {
  period: RevenuePeriod;
  date: string;        // YYYY-MM-DD
  fromDate: string;    // ngày bắt đầu của kỳ (YYYY-MM-DD)
  toDate: string;      // ngày kết thúc của kỳ (YYYY-MM-DD)
  timezone: string;    // "Asia/Ho_Chi_Minh"
  currency: string;    // "VND"
  totalRevenue: number;
  paidOrders: number;
  generatedAt: string; // UTC ISO-8601
};
```

Ví dụ:

```json
{
  "code": 200,
  "success": true,
  "message": "get revenue successfully",
  "result": {
    "period": "MONTH",
    "date": "2026-09-20",
    "fromDate": "2026-09-01",
    "toDate": "2026-09-30",
    "timezone": "Asia/Ho_Chi_Minh",
    "currency": "VND",
    "totalRevenue": 649000,
    "paidOrders": 2,
    "generatedAt": "2026-09-20T18:00:00Z"
  }
}
```

> **Lưu ý quan trọng khi vẽ chart doanh thu**:
> - `/api/admin/revenue` hiện trả **tổng của 1 kỳ** (`totalRevenue`, `paidOrders`), chưa trả trực tiếp mảng time-series.
> - Để vẽ **KPI Cards** (Hôm nay / Tháng này / Năm nay): gọi song song 3 request với `period=DAY`, `period=MONTH`, `period=YEAR` (có thể bỏ `date` để backend tự lấy ngày Việt Nam hiện tại).
> - Để vẽ **Biểu đồ xu hướng doanh thu** theo ngày trong tuần/tháng hoặc theo tháng trong năm: FE có thể gọi `/api/admin/revenue` theo từng mốc ngày/tháng cần so sánh, **hoặc** lấy danh sách đơn `PAID` từ `/api/admin/revenue/orders` (bên dưới) và group theo ngày (`paidAt` quy đổi sang `Asia/Ho_Chi_Minh`) và `planCode` ở phía FE.

---

### 4.2. Chi tiết đơn hàng tạo doanh thu (Table + Chart theo gói/ngày)

```http
GET /api/admin/revenue/orders?period=MONTH&date=2026-09-20&page=0&size=20&sortBy=paidAt&direction=DESC
Authorization: Bearer <ADMIN_ACCESS_TOKEN>
```

#### Query parameters

| Query | Kiểu | Bắt buộc | Mặc định | Giá trị hợp lệ |
|---|---|---:|---|---|
| `page` | `number` | Không | `0` | `>= 0` |
| `size` | `number` | Không | `10` | `1` – `100` |
| `sortBy` | `string` | Không | `paidAt` | `paidAt`, `createdAt`, `amount`, `orderCode`, `planCode` |
| `direction` | `string` | Không | `DESC` | `ASC`, `DESC` |
| `period` | `string` | Không | Tất cả | `DAY`, `MONTH`, `YEAR` |
| `date` | `string` | Không | Ngày VN hiện tại (nếu có `period`) | `YYYY-MM-DD`, năm `2000`–`9998`. **Lưu ý**: gửi `date` mà không có `period` sẽ trả `400` |
| `planCode` | `string` | Không | Tất cả gói | `PREMIUM_MONTHLY`, `PREMIUM_YEARLY` |
| `search` | `string` | Không | Không lọc | Tối đa `100` ký tự; tìm theo `orderCode`, `buyer.email`, `buyer.fullName`, `buyer.code`, `buyer.phone` |

#### TypeScript Types

```ts
export type AdminRevenueOrderResponse = {
  orderId: string;
  orderCode: string;
  planCode: "BASIC" | "PREMIUM_MONTHLY" | "PREMIUM_YEARLY";
  amount: number;
  currency: string;
  status: "PAID";
  createdAt: string;
  expiresAt: string;
  paidAt: string;
  buyer: {
    id: string;
    code: string | null;
    email: string;
    phone: string | null;
    fullName: string | null;
    avatarUrl: string | null;
    role: Role;
    status: UserStatus;
  } | null;
  subscription: {
    id: string;
    planCode: MembershipPlanCode;
    status: "ACTIVE" | "EXPIRED" | "CANCELLED";
    active: boolean;
    startedAt: string;
    expiresAt: string;
    cancelledAt: string | null;
  } | null;
  payment: {
    sepayTransactionId: number;
    gateway: string | null;
    referenceCode: string | null;
    paymentCode: string | null;
    transferAmount: number;
    transferType: string | null;
    content: string | null;
    transactionAt: string | null;
  } | null;
};
```

#### Gợi ý dựng Chart từ `/api/admin/revenue/orders`

- **Donut Chart tỷ trọng gói Premium**: gom nhóm theo `planCode` (`PREMIUM_MONTHLY` vs `PREMIUM_YEARLY`) để tính tổng `amount` và số lượng đơn.
- **Bar/Area Chart doanh thu theo ngày** (khi số đơn trong kỳ `<= 100` hoặc tải hết các trang): convert `paidAt` sang ngày `Asia/Ho_Chi_Minh` (`Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" })`) rồi cộng dồn `amount`.

---

## 5. API Danh sách User (Chọn User xem Chart & KPI Tổng User)

```http
GET /api/admin/users?page=0&size=10&sortBy=createdAt&direction=DESC
Authorization: Bearer <ADMIN_ACCESS_TOKEN>
```

| Query | Mặc định | Giá trị hợp lệ |
|---|---|---|
| `page` | `0` | `>= 0` |
| `size` | `10` | `1` – `100` |
| `sortBy` | `createdAt` | `createdAt`, `updatedAt`, `email`, `fullName`, `code`, `status`, `role` |
| `direction` | `DESC` | `ASC`, `DESC` |
| `search` | Không lọc | `<= 100` ký tự (`email`, `fullName`, `code`, `phone`) |
| `status` | Tất cả | `ACTIVE`, `INACTIVE`, `BANNED` |
| `role` | Tất cả | `CLIENT`, `ADMIN` |

- Dùng `result.metadata.totalElements` để vẽ KPI card đếm tổng số user (hoặc gọi với `size=1&role=CLIENT&status=ACTIVE` / `BANNED` để lấy nhanh số lượng từng trạng thái).
- Click vào một dòng user → lấy `user.id` gọi `GET /api/admin/users/{id}?days=30` để hiển thị toàn bộ dashboard & biểu đồ hoạt động của user đó.

---

## 6. Ví dụ Code FE (TypeScript + Recharts)

### 6.1. Fetch dữ liệu User Chart

```ts
export async function fetchAdminUserDetail(
  userId: string,
  days = 30,
  accessToken: string,
): Promise<AdminUserDetailResponse> {
  const res = await fetch(`/api/admin/users/${userId}?days=${days}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const json: APIResponse<AdminUserDetailResponse> = await res.json();
  if (!res.ok || !json.success || !json.result) {
    throw new Error(json.message || `HTTP ${res.status}`);
  }
  return json.result;
}
```

### 6.2. Map sang Chart Components (ví dụ Recharts)

```tsx
// 1) Stacked Bar Chart theo ngày: usageChart.dailySeries
<BarChart data={detail.usageChart.dailySeries}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="label" />
  <YAxis allowDecimals={false} />
  <Tooltip />
  <Legend />
  <Bar dataKey="chatMessages" name="AI Chat" stackId="a" fill="#6366f1" />
  <Bar dataKey="mealLogs" name="Nhật ký bữa ăn" stackId="a" fill="#10b981" />
  <Bar dataKey="foodAnalyses" name="Phân tích món" stackId="a" fill="#f59e0b" />
  <Bar dataKey="recipeAdjustments" name="Điều chỉnh công thức" stackId="a" fill="#ec4899" />
</BarChart>

// 2) Bar Chart theo khung giờ: usageChart.hourlySeries
<BarChart data={detail.usageChart.hourlySeries}>
  <XAxis dataKey="label" />
  <YAxis allowDecimals={false} />
  <Tooltip />
  <Bar dataKey="totalActivities" name="Tổng hoạt động" fill="#3b82f6" />
  <Bar dataKey="chatMessages" name="Tin nhắn AI" fill="#8b5cf6" />
</BarChart>

// 3) Donut Chart tỷ trọng tính năng: usageChart.featureBreakdown
<PieChart>
  <Pie
    data={detail.usageChart.featureBreakdown}
    dataKey="count"
    nameKey="label"
    innerRadius={60}
    outerRadius={95}
  />
  <Tooltip formatter={(value, _name, item) => [`${value} (${item.payload.percentage}%)`, item.payload.label]} />
</PieChart>
```

---

## 7. Xử lý lỗi phía FE

Mọi lỗi đều trả về `APIResponse` với `success: false`:

| HTTP Status | Nguyên nhân thường gặp | FE nên xử lý |
|---:|---|---|
| `400` | `days` ngoài `1..90`; `id` không phải UUID; `period` không hợp lệ; `date` sai format hoặc năm ngoài `2000..9998`; gửi `date` mà thiếu `period` ở `/revenue/orders`; `size > 100` hoặc `sortBy` không được phép | Hiển thị thông báo validation / giữ bộ lọc hợp lệ |
| `401` | Thiếu token, token hết hạn, hoặc tài khoản ADMIN không còn `ACTIVE` | Refresh token hoặc chuyển về trang đăng nhập |
| `403` | Token hợp lệ nhưng không có `ROLE_ADMIN` | Hiển thị trang không có quyền truy cập |
| `404` | `userId` không tồn tại | Hiển thị trạng thái không tìm thấy user |
| `409` | Xung đột nghiệp vụ (vd: cố đổi trạng thái tài khoản `ADMIN`) | Hiển thị thông báo từ `message` |

---

## 8. Ghi chú phân biệt với Client Dashboard

Backend còn có endpoint `GET /api/dashboard?days=7` (`1`–`31` ngày) dành cho **người dùng cá nhân** xem biểu đồ dinh dưỡng của chính họ (`totals`, `averages`, `targets`, `targetAdherence`, `days[]`, `foodGroups[]`, `warnings[]`, `recentMeals[]`). Endpoint đó **không phải** thống kê toàn hệ thống cho Admin; màn hình Admin nên dùng nhóm `/api/admin/**` ở trên.
