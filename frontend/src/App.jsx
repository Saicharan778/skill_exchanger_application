import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Signin from "./auth/signin";
import Signup from "./auth/Signup";
import ForgotPassword from "./auth/ForgotPassword";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signin" replace />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
