"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"
import { z } from "zod"
import { Loader2, PlusCircle, Trash2, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import MapView from "./map-view"

const formSchema = z.object({
  locations: z.array(z.object({
    address: z.string().min(1, 'Address is required'),
  })).min(1, "At least one location is required."),
})

type FormValues = z.infer<typeof formSchema>

export default function SimpleMap() {
  const [locations, setLocations] = React.useState<string[]>(['238, Okhla Industrial Area, New Delhi', '42, Nehru Place, New Delhi', 'Connaught Place, New Delhi']);
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      locations: [
        { address: '238, Okhla Industrial Area, New Delhi' },
        { address: '42, Nehru Place, New Delhi' },
        { address: 'Connaught Place, New Delhi' }
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "locations",
  })
  
  const watchedLocations = form.watch('locations');

  async function onSubmit(values: FormValues) {
    setLocations(values.locations.map(l => l.address));
    toast({
        title: "Map Updated",
        description: "The map has been updated with the new locations.",
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MapPin /> Locations</CardTitle>
                <CardDescription>Add or remove locations to display on the map.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-end gap-2">
                    <FormField
                      control={form.control}
                      name={`locations.${index}.address`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel>Location {index + 1}</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter an address" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove location">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => append({ address: '' })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Location
                </Button>
              </CardContent>
            </Card>

            <Button type="submit" className="w-full">
              Update Map
            </Button>
          </form>
        </Form>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Map View</CardTitle>
            <CardDescription>Visual representation of your locations.</CardDescription>
          </CardHeader>
          <CardContent>
            <MapView locations={locations} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
