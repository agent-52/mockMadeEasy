import { Navigate, useLocation } from "react-router"
import { authStore } from "../store/auth.store"
import { FullScreenLoader } from "./FullScreenLoader"

export const ProtectedRoute = ({children}: {children: React.ReactNode}) => {

    const location = useLocation()

    const isAuthenticated = authStore((s:any) => s.isAuthenticated)
    const isCheckingAuth = authStore((s:any) => s.isCheckingAuth)
    if(isCheckingAuth){
        return <FullScreenLoader label="Checking your sign in…" />
    }
    if(!isAuthenticated){
        return <Navigate to={"/auth"} state={{from: location}} replace />
    }

    return children

}
