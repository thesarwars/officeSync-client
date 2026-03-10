import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api/baseApi";
import authReducer from "./slice/authSlice";
import userReducer from "./slice/userSlice";
import onboardingReducer from "./slice/onboardingSlice";
import integrationRedirectReducer from "./slice/integrationRedirectSlice";
import notificationVersionReducer from "./slice/notificationVersionSlice";
import storage from "redux-persist/lib/storage";
import { setupListeners } from "@reduxjs/toolkit/query";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

const persistAuthConfig = {
  key: "auth",
  storage,
};

const persistUserConfig = {
  key: "user",
  storage,
};

const persistOnboardingConfig = {
  key: "onboarding",
  storage,
};

const persistIntegrationRedirectConfig = {
  key: "integrationRedirect",
  storage,
};

const persistedAuthReducer = persistReducer(persistAuthConfig, authReducer);
const persistedUserReducer = persistReducer(persistUserConfig, userReducer);
const persistedOnboardingReducer = persistReducer(persistOnboardingConfig, onboardingReducer);
const persistedIntegrationRedirectReducer = persistReducer(persistIntegrationRedirectConfig, integrationRedirectReducer);

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: persistedAuthReducer,
    user: persistedUserReducer,
    onboarding: persistedOnboardingReducer,
    integrationRedirect: persistedIntegrationRedirectReducer,
    notificationVersion: notificationVersionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER, "baseApi/executeQuery/fulfilled"],
        ignoredPaths: ["baseApi.queries"],
      },
    }).concat(baseApi.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const persistor = persistStore(store);
