import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import "./index.css";
import { Provider } from "./components/ui/provider";
import { AuthProvider } from "./context/AuthContext";
import router from "./routes";
import { RouterProvider } from "react-router-dom";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
		<QueryClientProvider client={queryClient}>
			<AuthProvider>
				<Provider>
					<RouterProvider router={router} />
					<Toaster richColors position="top-right" />
				</Provider>
			</AuthProvider>
		</QueryClientProvider>
);
