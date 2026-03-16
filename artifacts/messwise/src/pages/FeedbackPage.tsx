import { useState } from "react";
import { useGetStudents, useGetMeals, useGetFeedback, useSubmitFeedback } from "@workspace/api-client-react";
import { Card, Button, Select, Label, Input } from "@/components/ui";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { SquareUser, Star, StarHalf } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/hooks/use-toast";

const formSchema = z.object({
  student_id: z.coerce.number().min(1, "Student is required"),
  meal_id: z.coerce.number().min(1, "Meal is required"),
  rating: z.number().min(1).max(5),
  comments: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function FeedbackPage() {
  const queryClient = useQueryClient();
  const { data: students } = useGetStudents();
  const { data: meals } = useGetMeals();
  const { data: feedbackRecords } = useGetFeedback();
  const submitMutation = useSubmitFeedback();

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { rating: 5, comments: "" }
  });

  const currentRating = watch("rating");

  const onSubmit = (data: FormValues) => {
    submitMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Feedback Submitted", description: "Thank you for the feedback!" });
        queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
        reset({ rating: 5, comments: "" });
      },
      onError: (err) => {
        toast({ title: "Error", description: "Failed to submit feedback", variant: "destructive" });
        console.error(err);
      }
    });
  };

  const StarDisplay = ({ rating }: { rating: number }) => {
    return (
      <div className="flex items-center gap-0.5 text-amber-500">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className={`w-4 h-4 ${star <= rating ? 'fill-current' : 'text-muted-foreground/30'}`} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-amber-500/10 rounded-xl">
          <SquareUser className="w-8 h-8 text-amber-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-primary">Student Feedback</h1>
          <p className="text-muted-foreground mt-1">Collect and analyze meal satisfaction ratings.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <Card className="p-6 lg:col-span-1 h-fit border-amber-500/20 shadow-amber-500/5">
          <h3 className="text-xl font-bold mb-6">Submit Feedback</h3>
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
              <Label>Rating</Label>
              <div className="flex gap-2 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setValue("rating", star)}
                    className={`p-2 rounded-lg transition-transform hover:scale-110 ${currentRating >= star ? 'text-amber-500' : 'text-muted-foreground/30'}`}
                  >
                    <Star className={`w-8 h-8 ${currentRating >= star ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Comments (Optional)</Label>
              <textarea
                {...register("comments")}
                className="flex min-h-[100px] w-full rounded-xl border border-input bg-card px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="How was the food?"
              />
            </div>

            <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20 mt-4" disabled={submitMutation.isPending}>
              {submitMutation.isPending ? "Submitting..." : "Submit Feedback"}
            </Button>
          </form>
        </Card>

        {/* List */}
        <Card className="p-0 lg:col-span-2 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border/50 bg-background/50">
            <h3 className="text-xl font-bold">Recent Reviews</h3>
          </div>
          <div className="overflow-y-auto max-h-[600px] p-6 space-y-4">
            {feedbackRecords?.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No feedback recorded yet.</div>
            ) : (
              feedbackRecords?.map((fb) => (
                <div key={fb.feedback_id} className="p-5 rounded-2xl bg-secondary/20 border border-secondary transition-all hover:shadow-md hover:border-primary/20">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm uppercase">
                        {(fb.student_name || 'ST').substring(0, 2)}
                      </div>
                      <div>
                        <p className="font-bold text-foreground">{fb.student_name || `Student #${fb.student_id}`}</p>
                        <p className="text-xs text-muted-foreground">{fb.meal_type} • {fb.meal_date ? format(new Date(fb.meal_date), 'MMM dd, yyyy') : ''}</p>
                      </div>
                    </div>
                    <div className="bg-white px-3 py-1.5 rounded-full shadow-sm">
                      <StarDisplay rating={fb.rating} />
                    </div>
                  </div>
                  {fb.comments ? (
                    <p className="text-foreground/80 mt-2 bg-white/50 p-4 rounded-xl text-sm italic border border-white">"{fb.comments}"</p>
                  ) : (
                    <p className="text-muted-foreground text-sm mt-2 italic">No comments provided.</p>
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
