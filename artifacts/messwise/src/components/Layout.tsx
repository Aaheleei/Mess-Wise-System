import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
	LayoutDashboard,
	Users,
	SquareUser,
	Trash2,
	PieChart,
	Menu,
	X,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserRole } from "@/pages/RoleSelectionPage";

const navItems = [
	{
		href: "/dashboard",
		label: "Dashboard",
		icon: LayoutDashboard,
		roles: ["student", "staff"] as const,
	},
	{
		href: "/attendance",
		label: "Attendance",
		icon: Users,
		roles: ["student"] as const,
	},
	{
		href: "/feedback",
		label: "Feedback",
		icon: SquareUser,
		roles: ["student"] as const,
	},
	{
		href: "/waste",
		label: "Waste Entry",
		icon: Trash2,
		roles: ["staff"] as const,
	},
	{
		href: "/analytics",
		label: "Analytics",
		icon: PieChart,
		roles: ["staff"] as const,
	},
];

export function Layout({
	children,
	role,
}: {
	children: React.ReactNode;
	role: UserRole | null;
}) {
	const [location] = useLocation();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const visibleNavItems = role
		? navItems.filter((item) =>
				item.roles.some((allowedRole) => allowedRole === role),
			)
		: [];

	return (
		<div className="min-h-screen bg-background flex w-full">
			{/* Mobile Menu Backdrop */}
			<AnimatePresence>
				{isMobileMenuOpen && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => setIsMobileMenuOpen(false)}
						className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm lg:hidden"
					/>
				)}
			</AnimatePresence>

			{/* Sidebar */}
			<aside
				className={cn(
					"fixed inset-y-0 left-0 z-50 w-72 bg-card border-r border-border/50 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0",
					isMobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
				)}>
				<div className="p-6 flex items-center justify-between">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
							<PieChart className="w-6 h-6 text-primary-foreground" />
						</div>
						<span className="font-display text-2xl font-bold tracking-tight text-primary">
							MessWise
						</span>
					</div>
					<button
						className="lg:hidden p-2 text-muted-foreground hover:bg-muted rounded-lg"
						onClick={() => setIsMobileMenuOpen(false)}>
						<X className="w-5 h-5" />
					</button>
				</div>

				<nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
					{visibleNavItems.map((item) => {
						const isActive = location === item.href;
						return (
							<Link
								key={item.href}
								href={item.href}
								onClick={() => setIsMobileMenuOpen(false)}>
								<div
									className={cn(
										"flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all duration-200 cursor-pointer group relative overflow-hidden",
										isActive
											? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
											: "text-muted-foreground hover:bg-primary/5 hover:text-primary",
									)}>
									<item.icon
										className={cn(
											"w-5 h-5 transition-transform group-hover:scale-110",
											isActive ? "text-primary-foreground" : "",
										)}
									/>
									<span>{item.label}</span>
									{isActive && (
										<motion.div
											layoutId="active-nav-indicator"
											className="absolute left-0 top-0 bottom-0 w-1 bg-white/20"
										/>
									)}
								</div>
							</Link>
						);
					})}
				</nav>
			</aside>

			{/* Main Content */}
			<main className="flex-1 lg:pl-72 flex flex-col min-h-screen">
				<header className="sticky top-0 z-30 flex items-center h-16 px-4 sm:px-6 bg-background/80 backdrop-blur-md border-b border-border/50 lg:hidden">
					<button
						onClick={() => setIsMobileMenuOpen(true)}
						className="p-2 -ml-2 text-muted-foreground hover:bg-muted rounded-lg">
						<Menu className="w-6 h-6" />
					</button>
					<span className="ml-2 font-display text-xl font-bold text-primary">
						MessWise
					</span>
				</header>

				<div className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
					<motion.div
						key={location}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -10 }}
						transition={{ duration: 0.3 }}
						className="h-full">
						{children}
					</motion.div>
				</div>
			</main>
		</div>
	);
}
