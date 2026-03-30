import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import {
	Component,
	type ErrorInfo,
	type ReactNode,
	useEffect,
	useState,
} from "react";

// Pages
import Dashboard from "@/pages/Dashboard";
import AttendancePage from "@/pages/AttendancePage";
import FeedbackPage from "@/pages/FeedbackPage";
import WasteEntryPage from "@/pages/WasteEntryPage";
import AnalyticsPage from "@/pages/AnalyticsPage";
import RoleSelectionPage, { type UserRole } from "@/pages/RoleSelectionPage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: 1,
			throwOnError: false,
		},
	},
});

type AppErrorBoundaryState = {
	hasError: boolean;
	message: string;
};

class AppErrorBoundary extends Component<
	{ children: ReactNode },
	AppErrorBoundaryState
> {
	state: AppErrorBoundaryState = { hasError: false, message: "" };

	static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
		const message =
			error instanceof Error ? error.message : "Unknown runtime error";
		return { hasError: true, message };
	}

	componentDidCatch(error: unknown, info: ErrorInfo) {
		console.error("App runtime error:", error, info);
	}

	render() {
		if (this.state.hasError) {
			return (
				<div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
					<div className="max-w-lg w-full rounded-xl border border-destructive/30 bg-card p-6 space-y-3">
						<h1 className="text-xl font-bold text-destructive">
							Something went wrong
						</h1>
						<p className="text-sm text-muted-foreground break-words">
							{this.state.message}
						</p>
						<p className="text-xs text-muted-foreground">
							Try reloading the page. If this persists, check the browser
							console.
						</p>
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}

const roleAllowedRoutes: Record<UserRole, string[]> = {
	student: ["/dashboard", "/attendance", "/feedback"],
	staff: ["/dashboard", "/waste", "/analytics"],
};

function Router({
	role,
	onContinue,
}: {
	role: UserRole | null;
	onContinue: (nextRole: UserRole) => void;
}) {
	const [location, setLocation] = useLocation();

	useEffect(() => {
		if (!role) {
			if (location !== "/") {
				setLocation("/");
			}
			return;
		}

		if (location === "/") {
			return;
		}

		if (!roleAllowedRoutes[role].includes(location)) {
			setLocation("/dashboard");
		}
	}, [location, role, setLocation]);

	return (
		<Switch>
			<Route path="/">
				<RoleSelectionPage
					defaultRole={role}
					onContinue={(nextRole) => {
						onContinue(nextRole);
						setLocation("/dashboard");
					}}
				/>
			</Route>

			<Route>
				<Layout role={role}>
					<Switch>
						<Route path="/dashboard" component={Dashboard} />
						<Route path="/attendance" component={AttendancePage} />
						<Route path="/feedback" component={FeedbackPage} />
						<Route path="/waste" component={WasteEntryPage} />
						<Route path="/analytics" component={AnalyticsPage} />
						<Route component={NotFound} />
					</Switch>
				</Layout>
			</Route>
		</Switch>
	);
}

function App() {
	const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

	return (
		<AppErrorBoundary>
			<QueryClientProvider client={queryClient}>
				<TooltipProvider>
					<WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
						<Router role={selectedRole} onContinue={setSelectedRole} />
					</WouterRouter>
					<Toaster />
				</TooltipProvider>
			</QueryClientProvider>
		</AppErrorBoundary>
	);
}

export default App;
