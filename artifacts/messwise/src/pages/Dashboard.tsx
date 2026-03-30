import {
	useGetStudents,
	useGetMeals,
	useGetDailyWaste,
	useGetFeedback,
	useGetWaste,
} from "@workspace/api-client-react";
import { Card } from "@/components/ui";
import { Users, Utensils, Trash2, Star, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip as RechartsTooltip,
	ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
	const { data: students } = useGetStudents();
	const { data: meals } = useGetMeals();
	const { data: dailyWaste } = useGetDailyWaste();
	const { data: feedback } = useGetFeedback();
	const { data: waste } = useGetWaste();

	const today = format(new Date(), "yyyy-MM-dd");

	const totalStudents = students?.length || 0;
	const mealsToday =
		meals?.filter((m) => m.meal_date.startsWith(today)).length || 0;

	const todayWaste =
		dailyWaste?.find((dw) => dw.waste_date.startsWith(today))?.total_waste_kg ||
		0;

	const recentFeedback = feedback?.slice(0, 5) || [];
	const recentWaste = waste?.slice(0, 5) || [];

	const chartData =
		dailyWaste
			?.slice(0, 7)
			.reverse()
			.map((dw) => ({
				date: format(new Date(dw.waste_date), "MMM dd"),
				waste: Number(dw.total_waste_kg),
			}))
			.filter((point) => Number.isFinite(point.waste)) || [];

	return (
		<div className="space-y-8">
			<div>
				<h1 className="text-3xl font-bold text-primary">Dashboard Overview</h1>
				<p className="text-muted-foreground mt-1">
					Welcome back. Here's what's happening in the mess today.
				</p>
			</div>

			{/* Stats Grid */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
				<StatCard
					title="Total Students"
					value={totalStudents}
					icon={Users}
					color="bg-blue-500/10 text-blue-600"
				/>
				<StatCard
					title="Meals Today"
					value={mealsToday}
					icon={Utensils}
					color="bg-primary/10 text-primary"
				/>
				<StatCard
					title="Total Waste Today"
					value={`${todayWaste} kg`}
					icon={Trash2}
					color="bg-destructive/10 text-destructive"
				/>
				<StatCard
					title="Avg Rating Today"
					value="4.2 / 5"
					icon={Star}
					color="bg-amber-500/10 text-amber-600"
				/>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				{/* Chart */}
				<Card className="lg:col-span-2 p-6 flex flex-col">
					<div className="flex items-center justify-between mb-6">
						<h3 className="text-lg font-bold">Waste Trend (Last 7 Days)</h3>
						<div className="p-2 bg-primary/10 rounded-lg text-primary">
							<TrendingUp className="w-5 h-5" />
						</div>
					</div>
					<div className="flex-1 min-h-[300px]">
						{chartData.length > 0 ? (
							<ResponsiveContainer width="100%" height="100%">
								<LineChart data={chartData}>
									<CartesianGrid
										strokeDasharray="3 3"
										vertical={false}
										stroke="hsl(var(--border))"
									/>
									<XAxis
										dataKey="date"
										axisLine={false}
										tickLine={false}
										tick={{
											fontSize: 12,
											fill: "hsl(var(--muted-foreground))",
										}}
										dy={10}
									/>
									<YAxis
										axisLine={false}
										tickLine={false}
										tick={{
											fontSize: 12,
											fill: "hsl(var(--muted-foreground))",
										}}
										domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.1)]}
									/>
									<RechartsTooltip
										contentStyle={{
											borderRadius: "12px",
											border: "none",
											boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
										}}
									/>
									<Line
										type="monotone"
										dataKey="waste"
										stroke="hsl(var(--primary))"
										strokeWidth={3}
										dot={{ r: 4, fill: "hsl(var(--primary))" }}
										activeDot={{ r: 6 }}
									/>
								</LineChart>
							</ResponsiveContainer>
						) : (
							<div className="h-full flex items-center justify-center text-muted-foreground">
								Not enough data for chart
							</div>
						)}
					</div>
				</Card>

				{/* Recent Feedback */}
				<Card className="p-6 flex flex-col">
					<h3 className="text-lg font-bold mb-6">Recent Feedback</h3>
					<div className="space-y-4 flex-1 overflow-y-auto">
						{recentFeedback.length === 0 ? (
							<div className="text-center text-muted-foreground py-8">
								No feedback today
							</div>
						) : (
							recentFeedback.map((fb) => (
								<div
									key={fb.feedback_id}
									className="p-4 rounded-xl bg-background border border-border/50">
									<div className="flex justify-between items-start mb-2">
										<span className="font-semibold text-sm">
											{fb.student_name || `Student #${fb.student_id}`}
										</span>
										<div className="flex items-center text-amber-500">
											<Star className="w-3 h-3 fill-current" />
											<span className="text-xs font-bold ml-1">
												{fb.rating}
											</span>
										</div>
									</div>
									<p className="text-xs text-muted-foreground truncate">
										{fb.meal_type} - {format(new Date(fb.meal_date!), "MMM dd")}
									</p>
									{fb.comments && (
										<p className="text-sm mt-2 text-foreground/80 line-clamp-2">
											"{fb.comments}"
										</p>
									)}
								</div>
							))
						)}
					</div>
				</Card>
			</div>
		</div>
	);
}

function StatCard({ title, value, icon: Icon, color }: any) {
	return (
		<Card className="p-6">
			<div className="flex items-center gap-4">
				<div
					className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
					<Icon className="w-6 h-6" />
				</div>
				<div>
					<p className="text-sm font-medium text-muted-foreground">{title}</p>
					<p className="font-display text-2xl font-bold">{value}</p>
				</div>
			</div>
		</Card>
	);
}
