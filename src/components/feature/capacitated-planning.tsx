"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"
import { z } from "zod"
import { Loader2, PlusCircle, Trash2, Package, Truck, Boxes } from "lucide-react"

import { optimizeCapacityPlacement, type OptimizeCapacityPlacementOutput } from "@/ai/flows/optimize-capacity-placement"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "../ui/separator"
import RouteReportCard from "./route-report-card"

const formSchema = z.object({
  deliveries: z.array(z.object({
    id: z.string().min(1, 'ID is required'),
    size: z.coerce.number({invalid_type_error: "Must be a number"}).positive('Size must be positive'),
    priority: z.coerce.number({invalid_type_error: "Must be a number"}).positive('Priority must be positive'),
  })).min(1, "At least one delivery is required."),
  vehicles: z.array(z.object({
    id: z.string().min(1, 'ID is required'),
    capacity: z.coerce.number({invalid_type_error: "Must be a number"}).positive('Capacity must be positive'),
  })).min(1, "At least one vehicle is required."),
})

type FormValues = z.infer<typeof formSchema>

export default function CapacitatedPlanning() {
  const [optimizationResult, setOptimizationResult] = React.useState<OptimizeCapacityPlacementOutput | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deliveries: [
        { id: 'D1', size: 10, priority: 1 },
        { id: 'D2', size: 25, priority: 2 },
        { id: 'D3', size: 15, priority: 1 },
      ],
      vehicles: [
        { id: 'V1', capacity: 50 },
        { id: 'V2', capacity: 30 },
      ]
    },
  })

  const { fields: deliveryFields, append: appendDelivery, remove: removeDelivery } = useFieldArray({
    control: form.control,
    name: "deliveries",
  })

  const { fields: vehicleFields, append: appendVehicle, remove: removeVehicle } = useFieldArray({
    control: form.control,
    name: "vehicles",
  })

  async function onSubmit(values: FormValues) {
    setIsLoading(true)
    setOptimizationResult(null)
    try {
      const result = await optimizeCapacityPlacement(values)
      setOptimizationResult(result)
      toast({
        title: "Optimization Successful",
        description: "Delivery placements have been calculated.",
      })
    } catch (error) {
      console.error("Optimization failed:", error)
      toast({
        variant: "destructive",
        title: "Optimization Failed",
        description: "Could not process the optimization request. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Package /> Deliveries</CardTitle>
                <CardDescription>Add deliveries with their size and priority.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {deliveryFields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-start p-3 rounded-md border">
                      <FormField
                        control={form.control}
                        name={`deliveries.${index}.id`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ID</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., D1" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`deliveries.${index}.size`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Size</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g., 10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`deliveries.${index}.priority`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Priority</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g., 1" {...field} />
                            </FormControl>
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="button" variant="ghost" size="icon" className="mt-7" onClick={() => removeDelivery(index)} aria-label="Remove delivery">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendDelivery({ id: `D${deliveryFields.length + 1}`, size: 10, priority: 1 })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Delivery
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Truck /> Vehicles</CardTitle>
                <CardDescription>Add vehicles and their total capacity.</CardDescription>
              </CardHeader>
              <CardContent>
              <div className="space-y-4">
                  {vehicleFields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-start p-3 rounded-md border">
                       <FormField
                        control={form.control}
                        name={`vehicles.${index}.id`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ID</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., V1" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`vehicles.${index}.capacity`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Capacity</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g., 100" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="button" variant="ghost" size="icon" className="mt-7" onClick={() => removeVehicle(index)} aria-label="Remove vehicle">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendVehicle({ id: `V${vehicleFields.length + 1}`, capacity: 100 })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Vehicle
                </Button>
              </CardContent>
            </Card>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Boxes className="mr-2 h-4 w-4" />}
              Optimize Placement
            </Button>
          </form>
        </Form>
      </div>

      <div className="space-y-6">
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle>Optimization Results</CardTitle>
            <CardDescription>AI-powered suggestions for delivery placements.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            {optimizationResult && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold">Summary</h3>
                  <p className="text-sm text-muted-foreground">{optimizationResult.summary}</p>
                </div>
                <Separator />
                <div className="space-y-4">
                  <h3 className="font-semibold">Vehicle Assignments</h3>
                  {optimizationResult.vehicleAssignments.map(assignment => {
                    const vehicle = form.getValues('vehicles').find(v => v.id === assignment.vehicleId)
                    const deliveries = form.getValues('deliveries').filter(d => assignment.deliveryIds.includes(d.id))
                    
                    return (
                        <RouteReportCard key={assignment.vehicleId} vehicleId={assignment.vehicleId} vehicleData={vehicle} deliveryData={{type: "capacitated", deliveries}} />
                    )
                  })}
                </div>
              </div>
            )}
            {!isLoading && !optimizationResult && (
              <div className="flex items-center justify-center text-muted-foreground h-64">
                <p>Results will be displayed here after optimization.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
