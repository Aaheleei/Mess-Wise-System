import { 
  useGetAttendancePerMeal, 
  useGetMealRatings, 
  useGetTopMeals, 
  useGetHighestWastage,
  useGetDailyWaste,
  useGetAvgAttendance,
  useGetWasteAlerts,
  useGetWeeklyReport
} from "@workspace/api-client-react";
import { Card, Badge } from "@/components/ui";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { PieChart as PieChartIcon, TrendingDown, AlertCircle, Award } from "lucide-react";

export default function AnalyticsPage() {
  const { data: avgAttendance } = useGetAvgAttendance();
  const { data: attendancePerMeal } = useGetAttendancePerMeal();
  const { data: mealRatings } = useGetMealRatings();
  const { data: topMeals } = useGetTopMeals();
  const { data: highestWastage } = useGetHighestWastage();
  const { data: dailyWaste } = useGetDailyWaste();
  const { data: wasteAlerts } = useGetWasteAlerts();
  const { data: weeklyReport } = useGetWeeklyReport();

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-indigo-500/10 rounded-xl">
          <PieChartIcon className="w-8 h-8 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-indigo-900 dark:text-indigo-400">Admin Analytics</h1>
          <p className="text-muted-foreground mt-1">Comprehensive insights into mess operations.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/40 dark:to-card border-indigo-100">
          <p className="text-sm font-semibold text-indigo-600 mb-2">Average Attendance</p>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold text-indigo-900 dark:text-indigo-300">
              {avgAttendance?.avg_attendance ? Math.round(Number(avgAttendance.avg_attendance)) : 0}
            </span>
            <span className="text-sm font-medium text-muted-foreground">students/meal</span>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/40 dark:to-card border-emerald-100">
          <p className="text-sm font-semibold text-emerald-600 mb-2">Overall Quality Rating</p>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold text-emerald-900 dark:text-emerald-300">
              {mealRatings && mealRatings.length > 0 
                ? (mealRatings.reduce((acc, curr) => acc + Number(curr.avg_rating), 0) / mealRatings.length).toFixed(1) 
                : 0}
            </span>
            <span className="text-sm font-medium text-muted-foreground">/ 5.0</span>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-rose-50 to-white dark:from-rose-950/40 dark:to-card border-rose-100">
          <p className="text-sm font-semibold text-rose-600 mb-2">Total Waste (7 Days)</p>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold text-rose-900 dark:text-rose-300">
              {dailyWaste && dailyWaste.length > 0 ? dailyWaste.reduce((acc, curr) => acc + Number(curr.total_waste_kg), 0).toFixed(1) : 0}
            </span>
            <span className="text-sm font-medium text-muted-foreground">kg</span>
          </div>
        </Card>
      </div>

      {/* Alerts Section */}
      {wasteAlerts && wasteAlerts.length > 0 && (
        <Card className="border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 p-6">
          <h3 className="text-lg font-bold text-rose-700 flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5" /> Waste Threshold Alerts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wasteAlerts.map(alert => (
              <div key={alert.alert_id} className="bg-white dark:bg-card p-4 rounded-xl border border-rose-200 shadow-sm">
                <p className="font-bold text-sm">{alert.meal_type} ({alert.meal_date ? format(new Date(alert.meal_date), 'MMM dd') : ''})</p>
                <div className="mt-2 text-rose-600 font-bold text-lg">{alert.waste_quantity_kg} kg <span className="text-xs text-muted-foreground font-normal">limit: {alert.threshold_kg}kg</span></div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart: Attendance per meal */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6">Attendance by Meal</h3>
          <div className="h-[300px]">
            {attendancePerMeal && attendancePerMeal.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendancePerMeal.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="meal_type" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                  <Bar dataKey="total_attended" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-center text-muted-foreground py-10">No data available</p>}
          </div>
        </Card>

        {/* Chart: Rating per meal */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-6">Average Rating by Meal</h3>
          <div className="h-[300px]">
            {mealRatings && mealRatings.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mealRatings.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="meal_type" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <YAxis domain={[0, 5]} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                  <Bar dataKey="avg_rating" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-center text-muted-foreground py-10">No data available</p>}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Meals */}
        <Card className="p-0 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border/50 bg-amber-50/50 dark:bg-amber-950/20 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold">Top 5 Best Rated Meals</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/30">
                <tr>
                  <th className="px-6 py-3 font-semibold">Meal</th>
                  <th className="px-6 py-3 font-semibold text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {topMeals?.map((meal, idx) => (
                  <tr key={meal.meal_id} className="hover:bg-muted/30">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">{idx + 1}</div>
                        <div>
                          <p className="font-bold">{meal.meal_type}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(meal.meal_date), 'MMM dd, yyyy')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-display font-bold text-amber-500 text-lg">
                      {Number(meal.avg_rating).toFixed(1)} ★
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Highest Wastage */}
        <Card className="p-0 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border/50 bg-rose-50/50 dark:bg-rose-950/20 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-500" />
            <h3 className="text-lg font-bold">Highest Wastage Meals</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/30">
                <tr>
                  <th className="px-6 py-3 font-semibold">Meal</th>
                  <th className="px-6 py-3 font-semibold text-right">Waste (kg)</th>
                  <th className="px-6 py-3 font-semibold text-right">% of Prep</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {highestWastage?.map((meal) => (
                  <tr key={meal.meal_id} className="hover:bg-muted/30">
                    <td className="px-6 py-4">
                      <p className="font-bold">{meal.meal_type}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(meal.meal_date), 'MMM dd, yyyy')}</p>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-rose-600">
                      {meal.total_waste_kg}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Badge variant="danger">{Number(meal.waste_percentage).toFixed(1)}%</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Weekly Report Table */}
      <Card className="p-0 overflow-hidden flex flex-col">
        <div className="p-6 border-b border-border/50 bg-secondary/10 flex items-center gap-2">
          <h3 className="text-lg font-bold">Weekly Performance Report</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-secondary/30 text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Meal Type</th>
                <th className="px-6 py-4 font-semibold text-right">Attendance</th>
                <th className="px-6 py-4 font-semibold text-right">Avg Rating</th>
                <th className="px-6 py-4 font-semibold text-right">Waste (kg)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {weeklyReport?.map((row, idx) => (
                <tr key={idx} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-medium">{format(new Date(row.meal_date), 'EEE, MMM dd')}</td>
                  <td className="px-6 py-4">{row.meal_type}</td>
                  <td className="px-6 py-4 text-right font-semibold">{row.total_attendance}</td>
                  <td className="px-6 py-4 text-right">
                    {row.avg_rating ? (
                       <span className="text-amber-500 font-bold">{Number(row.avg_rating).toFixed(1)} ★</span>
                    ) : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {row.total_waste_kg ? (
                       <span className={Number(row.total_waste_kg) > 10 ? "text-rose-500 font-bold" : ""}>{Number(row.total_waste_kg).toFixed(1)}</span>
                    ) : '-'}
                  </td>
                </tr>
              ))}
              {(!weeklyReport || weeklyReport.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">No data available for this week.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
