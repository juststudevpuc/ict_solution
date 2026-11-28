import axios from "axios";
import { configs } from "../config/configs";

export const request = async (url = "", method = "get", data = {}) => {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (data instanceof FormData) {
    delete headers["Content-Type"];
  }

  try {
    if (!configs.base_url) {
      throw new Error("VITE_API_BASE_URL is missing. Check your .env.development file name.");
    }

    const baseUrl = configs.base_url.replace(/\/+$/, "");
    const endpoint = url.replace(/^\/+/, "");
    const sanitizedUrl = `${baseUrl}/${endpoint}`;

    const axiosConfig = {
      url: sanitizedUrl,
      method,
      headers,
    };

    if (method.toLowerCase() === "get") {
      axiosConfig.params = data;
    } else {
      axiosConfig.data = data;
    }

    const res = await axios(axiosConfig);
    return res.data;
  } catch (error) {
    const responseError = error?.response;

    if (responseError) {
      const isLoginRequest = url.replace(/^\/+/, "").startsWith("login");

      // Only force-logout on 401 for expired sessions, NOT failed login attempts
      if (responseError.status === 401 && !isLoginRequest) {
        localStorage.removeItem("token");
        const isAdminArea = window.location.pathname.startsWith("/admin");
        window.location.href = isAdminArea ? "/admin/login" : "/auth/login";
        return;
      }

      throw responseError.data;
    }

    throw error;
  }
};