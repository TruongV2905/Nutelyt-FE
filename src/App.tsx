import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import { persistor, store } from "@/redux/store";
import { router } from "@/configs/router";
import { queryClient } from "@/configs/queryclient";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { AuthInitializer } from "@/components/common/AuthInitializer";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <PersistGate loading={<LoadingSpinner />} persistor={persistor}>
          <AuthInitializer>
            <RouterProvider router={router} />
            <ToastContainer />
          </AuthInitializer>
        </PersistGate>
      </Provider>
    </QueryClientProvider>
  );
}

export default App;