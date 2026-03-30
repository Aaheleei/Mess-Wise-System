import { useMemo, useState } from "react";
import { UtensilsCrossed } from "lucide-react";

export type UserRole = "student" | "staff";

export default function RoleSelectionPage({
	defaultRole,
	onContinue,
}: {
	defaultRole: UserRole | null;
	onContinue: (role: UserRole) => void;
}) {
	const [selectedRole, setSelectedRole] = useState<UserRole | null>(
		defaultRole,
	);

	const continueText = useMemo(() => {
		if (selectedRole === "student") return "Continue as Student";
		if (selectedRole === "staff") return "Continue as Mess Staff";
		return "Continue";
	}, [selectedRole]);

	const handleContinue = () => {
		if (!selectedRole) return;
		onContinue(selectedRole);
	};

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		handleContinue();
	};

	return (
		<div className="min-h-screen bg-background flex items-center justify-center px-6">
			<form
				onSubmit={handleSubmit}
				className="w-full max-w-2xl rounded-3xl border border-border/60 bg-card p-8 sm:p-10 shadow-sm text-center">
				<div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
					<UtensilsCrossed className="w-8 h-8" />
				</div>

				<h1 className="text-3xl sm:text-4xl font-bold text-primary">
					Welcome to MessWise
				</h1>
				<p className="mt-3 text-muted-foreground max-w-xl mx-auto text-base sm:text-lg">
					A smart system to track mess attendance, feedback, and reduce food
					wastage.
				</p>

				<div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
					<button
						type="button"
						onClick={() => setSelectedRole("student")}
						className={`w-full rounded-2xl border px-6 py-6 text-lg font-semibold transition-colors ${
							selectedRole === "student"
								? "bg-primary text-primary-foreground border-primary"
								: "bg-card text-foreground border-border hover:bg-muted"
						}`}>
						Student
					</button>

					<button
						type="button"
						onClick={() => setSelectedRole("staff")}
						className={`w-full rounded-2xl border px-6 py-6 text-lg font-semibold transition-colors ${
							selectedRole === "staff"
								? "bg-primary text-primary-foreground border-primary"
								: "bg-card text-foreground border-border hover:bg-muted"
						}`}>
						Mess Staff
					</button>
				</div>

				<button
					type="submit"
					onClick={handleContinue}
					disabled={!selectedRole}
					className="mt-8 w-full rounded-2xl bg-primary text-primary-foreground px-6 py-4 text-lg font-semibold transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed">
					{continueText}
				</button>
			</form>
		</div>
	);
}
