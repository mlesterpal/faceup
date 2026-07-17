import axios, { type AxiosRequestConfig } from "axios";
import { clearAuthSession, getAuthToken } from "./authSession";

const API_BASE_URL =
	(import.meta.env.VITE_API_BASE_URL as string | undefined) ??
	"https://localhost:7241/api";

export const axiosInstance = axios.create({
	baseURL: API_BASE_URL,
});

axiosInstance.interceptors.request.use((config) => {
	const token = getAuthToken();
	if (token) {
		config.headers = config.headers ?? {};
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

axiosInstance.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error?.response?.status === 401) {
			clearAuthSession();
		}
		return Promise.reject(error);
	},
);

export interface FetchResponse<T> {
	results: T[];
}

class APIClient<T> {
	endpoint: string;

	constructor(endpoint: string) {
		this.endpoint = endpoint;
	}

	getAll = (config?: AxiosRequestConfig) => {
		return axiosInstance
			.get<FetchResponse<T>>(this.endpoint, config)
			.then((res) => res.data);	
	};

	get = (id: number | string) => {
		return axiosInstance
			.get<T>(this.endpoint + "/" + id)
			.then((res) => res.data);
	};

    post = (data: T) => {
		return axiosInstance.post<T>(this.endpoint, data).then((res) => res.data);
	};

	postFormData = (formData: FormData) => {
		return axiosInstance
			.post<T>(this.endpoint, formData, {
				headers: { "Content-Type": "multipart/form-data" },
			})
			.then((res) => res.data);
	};

	put = (id: number | string, data: T | null) => {
		return axiosInstance.put<T>(this.endpoint + "/" + id, data).then((res) => res.data);
	};

	delete = (config?: AxiosRequestConfig) => {
		return axiosInstance.delete<T>(this.endpoint, config).then((res) => res.data);
	};
}

export default APIClient;