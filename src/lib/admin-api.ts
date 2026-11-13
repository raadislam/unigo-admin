import axios from "axios";

const adminApi = axios.create({ baseURL: "/api/admin", timeout: 20000, headers: { Accept: "application/json" } });

adminApi.interceptors.request.use(config => {
  if (typeof window !== "undefined") {
    const token = sessionStorage.getItem("unigo_admin_session");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default adminApi;
