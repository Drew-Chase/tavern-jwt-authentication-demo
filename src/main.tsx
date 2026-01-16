import React from "react";
import {BrowserRouter, Route, Routes, useNavigate} from "react-router-dom";
import ReactDOM from "react-dom/client";

import "./css/index.css";
import LoginPage from "./pages/LoginPage.tsx";
import {HeroUIProvider} from "@heroui/react";
import {AuthProvider} from "./providers/AuthenticationProvider.tsx";
import {ProtectedRoute} from "./components/ProtectedRoute.tsx";


ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <MainContentRenderer/>
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);

export function MainContentRenderer()
{
    const navigate = useNavigate();
    return (
        <HeroUIProvider navigate={navigate}>
            <Routes>
                <Route>
                    <Route path="/login" element={<LoginPage/>}/>
                    <Route path="/register" element={<LoginPage/>}/>
                    <Route element={<ProtectedRoute/>}>
                        <Route path={"/"} element={<div>Success!</div>} />
                    </Route>
                </Route>
            </Routes>
        </HeroUIProvider>
    );
}
