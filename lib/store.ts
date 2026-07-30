import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api/baseApi";
import { backofficeApi } from "./api/backofficeApi";
import authReducer from "./slice/authSlice";
import userReducer from "./slice/userSlice";
import onboardingReducer from "./slice/onboardingSlice";
import integrationRedirectReducer from "./slice/integrationRedirectSlice";
import notificationVersionReducer from "./slice/notificationVersionSlice";
import backofficeUserReducer from "./slice/backofficeUserSlice";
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

// Own persist key ("backofficeUser") — never shares a key/reducer with the customer
// `user` slice above. See helpers/backofficeSessionHelper.ts for why that separation
// matters when clearing a session.
const persistBackofficeUserConfig = {
  key: "backofficeUser",
  storage,
};

const persistedAuthReducer = persistReducer(persistAuthConfig, authReducer);
const persistedUserReducer = persistReducer(persistUserConfig, userReducer);
const persistedOnboardingReducer = persistReducer(persistOnboardingConfig, onboardingReducer);
const persistedIntegrationRedirectReducer = persistReducer(persistIntegrationRedirectConfig, integrationRedirectReducer);
const persistedBackofficeUserReducer = persistReducer(persistBackofficeUserConfig, backofficeUserReducer);

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    [backofficeApi.reducerPath]: backofficeApi.reducer,
    auth: persistedAuthReducer,
    user: persistedUserReducer,
    onboarding: persistedOnboardingReducer,
    integrationRedirect: persistedIntegrationRedirectReducer,
    notificationVersion: notificationVersionReducer,
    backofficeUser: persistedBackofficeUserReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
          "baseApi/executeQuery/fulfilled",
          "backofficeApi/executeQuery/fulfilled",
        ],
        ignoredPaths: ["baseApi.queries", "backofficeApi.queries"],
      },
    }).concat(baseApi.middleware, backofficeApi.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const persistor = persistStore(store);
