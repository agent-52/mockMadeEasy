import axios from "axios";
import { authStore } from "../store/auth.store";

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
    withCredentials: true
})

let refreshPromise: Promise<void> | null = null

// Refresh tokens rotate on every successful request. All callers (route
// startup and a 401 response) must share one request so duplicate calls cannot
// invalidate each other's newly issued cookie.
export const refreshAuthSession = (): Promise<void> => {
    if (!refreshPromise) {
        refreshPromise = apiClient.get("/api/auth/refresh")
            .then(() => undefined)
            .finally(() => { refreshPromise = null })
    }
    return refreshPromise
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {

        const originalRequest = error.config
        if (!originalRequest) return Promise.reject(error)
        if(error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes("/auth/refresh")){

            originalRequest._retry = true
            
            try {
                await refreshAuthSession()

                return apiClient(originalRequest)
            } catch (refreshError) {
                (authStore.getState() as any).setIsAuthenticated(false)
                return Promise.reject(refreshError)
            }
            
        }

        return Promise.reject(error)
    }
)
export {apiClient}
