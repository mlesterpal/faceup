import { useMutation } from "@tanstack/react-query";
import type { LoginData } from "../entities/post/LoginData";
import type { AuthResponse } from "../entities/response/AuthResponse";
import { axiosInstance } from "../services/apiClient";

export const useLogin = () => {
	return useMutation<AuthResponse, Error, LoginData>({
		mutationFn: (data: LoginData) =>
			axiosInstance.post<AuthResponse>("/user/login", data).then((res) => res.data),
	});
};
