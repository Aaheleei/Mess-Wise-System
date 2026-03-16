import { useState } from "react";
import { useGetStudents, useGetMeals, useGetAttendance, useRecordAttendance } from "@workspace/api-client-react";
import { Card, Button, Select, Label, Badge } from "@/components/ui";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Users, CheckCircle2, XCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/hooks/use-toast";

const formSchema = z.object({
  student_id: z.coerce.number().min(1, "Student is required"),
  meal_id: z.coerce.number().min(1, "Meal is required"),
  attended: z.boolean().default(true),
});

type FormValues = z.infer<typeof formSchema>;

export default function AttendancePage() {
  const queryClient = useQueryClient();
  const { data: students } = useGetStudents();
  const { data: meals } = useGetMeals();
  const { data: attendanceRecords } = useGetAttendance();
  const recordMutation = useRecordAttendance();

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { attended: true }
  });

  const isAttended = watch("attended");

  const onSubmit = (data: FormValues) => {
    recordMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Success", description: "Attendance recorded successfully!" });
        queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
        reset({ attended: true });
      },
      onError: (err) => {
        toast({ title: "Error", description: "Failed to record attendance", variant: "destructive" });
        console.error(err);
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-primary/10 rounded-xl">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-primary">Attendance Tracking</h1>
          <p className="text-muted-foreground mt-1">Record and monitor student meal attendance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <Card className="p-6 lg:col-span-1 h-fit">
          <h3 className="text-xl font-bold mb-6">Record Entry</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <Label>Student</Label>
              <Select {...register("student_id")}>
                <option value="">Select a student...</option>
                {students?.map(s => (
                  <option key={s.student_id} value={s.student_id}>
                    {s.roll_number} - {s.name}
                  </option>
                ))}
              </Select>
              {errors.student_id && <p className="text-xs text-destructive mt-1">{errors.student_id.message}</p>}
            </div>

            <div>
              <Label>Meal</Label>
              <Select {...register("meal_id")}>
                <option value="">Select a meal...</option>
                {meals?.map(m => (
                  <option key={m.meal_id} value={m.meal_id}>
                    {m.meal_type} ({format(new Date(m.meal_date), 'MMM dd')})
                  </option>
                ))}
              </Select>
              {errors.meal_id && <p className="text-xs text-destructive mt-1">{errors.meal_id.message}</p>}
            </div>

            <div>
              <Label>Status</Label>
              <div className="flex gap-4 mt-2">
                <button
                  type="button"
                  onClick={() => setValue("attended", true)}
                  className={`flex-1 py-3 rounded-xl border-2 font-semibold transition-all ${isAttended ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:bg-muted'}`}
                >
                  Present
                </button>
                <button
                  type="button"
                  onClick={() => setValue("attended", false)}
                  className={`flex-1 py-3 rounded-xl border-2 font-semibold transition-all ${!isAttended ? 'border-destructive bg-destructive/5 text-destructive' : 'border-border text-muted-foreground hover:bg-muted'}`}
                >
                  Absent
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full mt-4" disabled={recordMutation.isPending}>
              {recordMutation.isPending ? "Saving..." : "Save Record"}
            </Button>
          </form>
        </Card>

        {/* Table */}
        <Card className="p-0 lg:col-span-2 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border/50 bg-background/50">
            <h3 className="text-xl font-bold">Recent Records</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/30 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-semibold">Student</th>
                  <th className="px-6 py-4 font-semibold">Meal</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {attendanceRecords?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      No attendance records found.
                    </td>
                  </tr>
                ) : (
                  attendanceRecords?.slice(0, 10).map((record) => (
                    <tr key={record.attendance_id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium">{record.student_name || `ID: ${record.student_id}`}</td>
                      <td className="px-6 py-4 text-muted-foreground">{record.meal_type}</td>
                      <td className="px-6 py-4 text-muted-foreground">{record.meal_date ? format(new Date(record.meal_date), 'MMM dd, yyyy') : '-'}</td>
                      <td className="px-6 py-4">
                        {record.attended ? (
                          <Badge variant="success" className="gap-1.5 px-3 py-1 text-sm"><CheckCircle2 className="w-3.5 h-3.5" /> Present</Badge>
                        ) : (
                          <Badge variant="danger" className="gap-1.5 px-3 py-1 text-sm"><XCircle className="w-3.5 h-3.5" /> Absent</Badge>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
