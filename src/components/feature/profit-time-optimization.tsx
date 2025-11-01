"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"
import { z } from "zod"
import { Loader2, PlusCircle, Trash2, Package, Truck, DollarSign, Clock, MapPin, Route } from "lucide-react"

import { suggestRoutePrioritization, type SuggestRoutePrioritizationOutput } from "@/ai/flows/suggest-route-prioritization"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "../ui/separator"
import RouteReportCard from "./route-report-card"
import MapView from "./map-view"

const formSchema = z.object({
  deliveries: z.array(z.object({
    deliveryId: z.string().min(1, 'ID is required'),
    priority: z.coerce.number().min(1, 'Priority must be at least 1'),
    timeWindowStart: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
    timeWindowEnd: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
    profit: z.coerce.number().min(0, 'Profit must be non-negative'),
    location: z.string().min(1, 'Location is required'),
  })).min(1, "At least one delivery is required."),
  vehicleCapacity: z.coerce.number().positive('Capacity must be positive'),
  totalVehicles: z.coerce.number().int().positive('Must have at least one vehicle'),
})

type FormValues = z.infer<typeof formSchema>

export default function ProfitTimeOptimization() {
  const [optimizationResult, setOptimizationResult] = React.useState<SuggestRoutePrioritizationOutput | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deliveries: [
        { deliveryId: 'D1', priority: 1, timeWindowStart: '09:00', timeWindowEnd: '12:00', profit: 100, location: '238, Okhla Industrial Area, New Delhi' },
        { deliveryId: 'D2', priority: 2, timeWindowStart: '10:00', timeWindowEnd: '13:00', profit: 150, location: '42, Nehru Place, New Delhi' },
        { deliveryId: 'D3', priority: 1, timeWindowStart: '11:00', timeWindowEnd: '14:00', profit: 120, location: 'Connaught Place, New Delhi' }
      ],
      vehicleCapacity: 100,
      totalVehicles: 2,
    },
  })

  const { fields: deliveryFields, append: appendDelivery, remove: removeDelivery } = useFieldArray({
    control: form.control,
    name: "deliveries",
  })
  
  const deliveryLocations = form.watch('deliveries').map(d => d.location).filter(Boolean);

  async function onSubmit(values: FormValues) {
    setIsLoading(true)
    setOptimizationResult(null)
    try {
      const result = await suggestRoutePrioritization(values)
      setOptimizationResult(result)
      toast({
        title: "Optimization Successful",
        description: "Prioritized routes have been generated.",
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
      <div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Package /> Deliveries</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {deliveryFields.map((field, index) => (
                  <div key={field.id} className="p-3 rounded-md border space-y-2">
                    <div className="flex justify-between items-center">
                      <p className="font-medium">Delivery {index+1}</p>
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeDelivery(index)} aria-label="Remove delivery">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name={`deliveries.${index}.deliveryId`} render={({ field }) => (
                          <FormItem><FormLabel>ID</FormLabel><FormControl><Input placeholder="e.g., D1" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`deliveries.${index}.priority`} render={({ field }) => (
                          <FormItem><FormLabel>Priority</FormLabel><FormControl><Input type="number" placeholder="e.g., 1" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`deliveries.${index}.timeWindowStart`} render={({ field }) => (
                          <FormItem><FormLabel>Start Time</FormLabel><FormControl><Input placeholder="HH:MM" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`deliveries.${index}.timeWindowEnd`} render={({ field }) => (
                          <FormItem><FormLabel>End Time</FormLabel><FormControl><Input placeholder="HH:MM" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`deliveries.${index}.profit`} render={({ field }) => (
                          <FormItem className="col-span-2"><FormLabel>Profit ($)</FormLabel><FormControl><Input type="number" placeholder="e.g., 150" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name={`deliveries.${index}.location`} render={({ field }) => (
                          <FormItem className="col-span-2"><FormLabel>Location</FormLabel><FormControl><Input placeholder="Address" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendDelivery({ deliveryId: `D${deliveryFields.length + 1}`, priority: 1, timeWindowStart: '09:00', timeWindowEnd: '17:00', profit: 50, location: '' })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Delivery
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Truck /> Vehicle Fleet</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="totalVehicles" render={({ field }) => (
                  <FormItem><FormLabel>Total Vehicles</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="vehicleCapacity" render={({ field }) => (
                  <FormItem><FormLabel>Vehicle Capacity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </CardContent>
            </Card>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Route className="mr-2 h-4 w-4" />}
              Optimize Routes
            </Button>
          </form>
        </Form>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Optimization Results</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex items-center justify-center h-full min-h-[300px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            {optimizationResult && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold">Strategy Explanation</h3>
                  <p className="text-sm text-muted-foreground">{optimizationResult.strategyExplanation}</p>
                </div>
                <Separator />
                <div className="space-y-4">
                  <h3 className="font-semibold">Prioritized Routes</h3>
                  <div className="space-y-4">
                  {optimizationResult.prioritizedRoutes.map(route => (
                    <RouteReportCard key={route.vehicleId} vehicleId={route.vehicleId} deliveryData={{ type: 'prioritized', deliveries: route.deliveries }} />
                  ))}
                  </div>
                </div>
                 <Separator />
                 <div>
                    <h3 className="font-semibold mb-4">Delivery Locations Map</h3>
                    <MapView locations={deliveryLocations} />
                 </div>
              </div>
            )}
            {!isLoading && !optimizationResult && (
              <div className="flex items-center justify-center text-muted-foreground h-full min-h-[300px]">
                <p>Results and map will be displayed here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
