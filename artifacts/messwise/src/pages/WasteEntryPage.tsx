import { useState } from "react";
import { useGetMeals, useGetWaste, useRecordWaste } from "@workspace/api-client-react";
import { Card, Button, Select, Label, Input, Badge } from "@/components/ui";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2, AlertTriangle, Leaf, ChefHat } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/hooks/use-toast";

const formSchema = z.object({
  meal_id: z.coerce.number().min(1, "Meal is required"),
  waste_quantity_kg: z.coerce.number().min(0.1, "Quantity must be > 0"),
  waste_category: z.string().min(1, "Category is required"),
  recorded_by: z.string().min(1, "Name is required"),
  waste_date: z.string().min(1, "Date is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function WasteEntryPage() {
  const queryClient = useQueryClient();
  const { data: meals } = useGetMeals();
  const { data: wasteRecords } = useGetWaste();
  const recordMutation = useRecordWaste();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { 
      waste_date: format(new Date(), "yyyy-MM-dd"),
      waste_category: "Cooked Food"
    }
  });

  const onSubmit = (data: FormValues) => {
    recordMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Waste Logged", description: "Food waste entry has been recorded." });
        queryClient.invalidateQueries({ queryKey: ["/api/waste"] });
        reset({ waste_date: format(new Date(), "yyyy-MM-dd"), waste_category: "Cooked Food", recorded_by: "" });
      },
      onError: (err) => {
        toast({ title: "Error", description: "Failed to record waste", variant: "destructive" });
        console.error(err);
      }
    });
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Raw Material': return <Leaf className="w-4 h-4" />;
      case 'Cooked Food': return <ChefHat className="w-4 h-4" />;
      default: return <Trash2 className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-destructive/10 rounded-xl">
          <Trash2 className="w-8 h-8 text-destructive" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-destructive">Waste Tracking</h1>
          <p className="text-muted-foreground mt-1">Log and monitor food wastage to optimize operations.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <Card className="p-6 lg:col-span-1 h-fit border-destructive/20 shadow-destructive/5">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Log Wastage
          </h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <Label>Date</Label>
              <Input type="date" {...register("waste_date")} />
              {errors.waste_date && <p className="text-xs text-destructive mt-1">{errors.waste_date.message}</p>}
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
              <Label>Quantity (kg)</Label>
              <div className="relative">
                <Input type="number" step="0.1" {...register("waste_quantity_kg")} className="pr-12" placeholder="e.g. 5.5" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-semibold">kg</span>
              </div>
              {errors.waste_quantity_kg && <p className="text-xs text-destructive mt-1">{errors.waste_quantity_kg.message}</p>}
            </div>

            <div>
              <Label>Category</Label>
              <Select {...register("waste_category")}>
                <option value="Cooked Food">Cooked Food</option>
                <option value="Raw Material">Raw Material</option>
                <option value="Serving Waste">Serving Waste</option>
                <option value="Other">Other</option>
              </Select>
              {errors.waste_category && <p className="text-xs text-destructive mt-1">{errors.waste_category.message}</p>}
            </div>
            
            <div>
              <Label>Recorded By</Label>
              <Input type="text" {...register("recorded_by")} placeholder="Staff name" />
              {errors.recorded_by && <p className="text-xs text-destructive mt-1">{errors.recorded_by.message}</p>}
            </div>

            <Button type="submit" variant="destructive" className="w-full mt-4" disabled={recordMutation.isPending}>
              {recordMutation.isPending ? "Logging..." : "Log Waste"}
            </Button>
          </form>
        </Card>

        {/* Table */}
        <Card className="p-0 lg:col-span-2 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-border/50 bg-background/50">
            <h3 className="text-xl font-bold">Waste Logbook</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/30 text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-semibold">Date & Meal</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Quantity</th>
                  <th className="px-6 py-4 font-semibold">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {wasteRecords?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      No waste records found.
                    </td>
                  </tr>
                ) : (
                  wasteRecords?.slice(0, 10).map((record) => (
                    <tr key={record.waste_id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-foreground">{record.meal_type}</p>
                        <p className="text-xs text-muted-foreground">{record.waste_date ? format(new Date(record.waste_date), 'MMM dd, yyyy') : '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="default" className="gap-1.5 font-medium">
                          {getCategoryIcon(record.waste_category)} {record.waste_category}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 font-display font-bold text-destructive text-base">
                        {record.waste_quantity_kg} kg
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{record.recorded_by}</td>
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
