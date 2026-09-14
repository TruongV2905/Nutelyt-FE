export interface User {
  id: number;
  name: string;
  age: number;
  email: string;
  status: "ACTIVE" | "INACTIVE" | "BANNED";
  address: string;
  phone: string;
  gender: "MALE" | "FEMALE";
  role: string;
  accessToken: string;
}
