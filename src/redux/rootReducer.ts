import { combineReducers } from "@reduxjs/toolkit";
import userReducer from "./features/userSlice";

const rootReducer = combineReducers({
  user: userReducer,
});

export default rootReducer;

// Nếu cần type riêng của rootReducer
export type RootReducerState = ReturnType<typeof rootReducer>;