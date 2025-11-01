'use server';

/**
 * @fileOverview An AI agent to optimize the initial placement of deliveries across vehicles based on capacity constraints.
 *
 * - optimizeCapacityPlacement - A function that handles the capacity optimization process.
 * - OptimizeCapacityPlacementInput - The input type for the optimizeCapacityPlacement function.
 * - OptimizeCapacityPlacementOutput - The return type for the optimizeCapacityPlacement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeCapacityPlacementInputSchema = z.object({
  deliveries: z.array(
    z.object({
      id: z.string().describe('Unique identifier for the delivery.'),
      size: z.number().describe('The size or volume of the delivery.'),
      priority: z.number().describe('The priority of the delivery, higher number means higher priority, used to influence placement.'),
    })
  ).describe('A list of deliveries with their sizes and priorities.'),
  vehicles: z.array(
    z.object({
      id: z.string().describe('Unique identifier for the vehicle.'),
      capacity: z.number().describe('The maximum capacity of the vehicle.'),
    })
  ).describe('A list of vehicles with their capacity.'),
});
export type OptimizeCapacityPlacementInput = z.infer<typeof OptimizeCapacityPlacementInputSchema>;

const OptimizeCapacityPlacementOutputSchema = z.object({
  vehicleAssignments: z.array(
    z.object({
      vehicleId: z.string().describe('The ID of the vehicle.'),
      deliveryIds: z.array(z.string()).describe('List of delivery IDs assigned to the vehicle.'),
    })
  ).describe('Assignments of deliveries to vehicles.'),
  summary: z.string().describe('A summary of the optimization process and results.'),
});
export type OptimizeCapacityPlacementOutput = z.infer<typeof OptimizeCapacityPlacementOutputSchema>;

export async function optimizeCapacityPlacement(input: OptimizeCapacityPlacementInput): Promise<OptimizeCapacityPlacementOutput> {
  return optimizeCapacityPlacementFlow(input);
}

const optimizeCapacityPlacementPrompt = ai.definePrompt({
  name: 'optimizeCapacityPlacementPrompt',
  input: {schema: OptimizeCapacityPlacementInputSchema},
  output: {schema: OptimizeCapacityPlacementOutputSchema},
  prompt: `You are an expert route planner, specializing in optimizing delivery routes.

Given a list of deliveries with their sizes and priorities, and a list of vehicles with their capacities,
determine the optimal placement of deliveries into vehicles such that the vehicle capacity is not exceeded.
Prioritize deliveries with higher priority scores.

Deliveries:
{{#each deliveries}}
- ID: {{this.id}}, Size: {{this.size}}, Priority: {{this.priority}}
{{/each}}

Vehicles:
{{#each vehicles}}
- ID: {{this.id}}, Capacity: {{this.capacity}}
{{/each}}

Output the vehicle assignments.
`,
});

const optimizeCapacityPlacementFlow = ai.defineFlow(
  {
    name: 'optimizeCapacityPlacementFlow',
    inputSchema: OptimizeCapacityPlacementInputSchema,
    outputSchema: OptimizeCapacityPlacementOutputSchema,
  },
  async input => {
    const {output} = await optimizeCapacityPlacementPrompt(input);
    return output!;
  }
);
