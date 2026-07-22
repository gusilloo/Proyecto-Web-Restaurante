import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Login from "../pages/Login";
import Mozo from "../pages/mozo/Mozo";
import Cocinero from "../pages/cocinero/Cocinero";

import ProtectedRoute from "../components/ProtectedRoute";
import PrivateLayout from "../components/PrivateLayout";



function AppRouter() {


    return (

        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={<Login />}
                />



                <Route
                    path="/mozo"
                    element={
                        <ProtectedRoute role="mozo">
                            <PrivateLayout>
                                <Mozo />
                            </PrivateLayout>
                        </ProtectedRoute>
                    }
                />



                <Route
                    path="/cocinero"
                    element={
                        <ProtectedRoute role="cocinero">
                            <PrivateLayout>

                                <Cocinero />

                            </PrivateLayout>
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}


export default AppRouter;