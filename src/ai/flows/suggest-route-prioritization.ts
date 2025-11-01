'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting route prioritization strategies to maximize profitability,
 * considering delivery priorities and time windows. It exports the `suggestRoutePrioritization` function, the
 * `SuggestRoutePrioritizationInput` type, and the `SuggestRoutePrioritizationOutput` type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRoutePrioritizationInputSchema = z.object({
  deliveries: z.array(
    z.object({
      deliveryId: z.string().describe('The unique identifier for the delivery.'),
      priority: z.number().describe('The priority of the delivery (e.g., 1-5, with 1 being highest).'),
      timeWindowStart: z.string().describe('The start of the delivery time window (e.g., HH:mm).'),
      timeWindowEnd: z.string().describe('The end of the delivery time window (e.g., HH:mm).'),
      profit: z.number().describe('The profit associated with the delivery.'),
      location: z.string().describe('The address for the delivery location')
    })
  ).describe('A list of deliveries with their priorities, time windows, and profit values.'),
  vehicleCapacity: z.number().describe('The capacity of the vehicle in appropriate units (e.g., weight or volume).'),
  totalVehicles: z.number().describe('Total vehicles available for deliveries')
});
export type SuggestRoutePrioritizationInput = z.infer<typeof SuggestRoutePrioritizationInputSchema>;

const SuggestRoutePrioritizationOutputSchema = z.object({
  strategyExplanation: z.string().describe('An explanation of the suggested route prioritization strategy.'),
  prioritizedRoutes: z.array(
    z.object({
      vehicleId: z.string().describe('Identifier of the vehicle assigned to the route'),
      deliveries: z.array(
        z.object({
          deliveryId: z.string().describe('The ID of the delivery included in this route.'),
          estimatedArrivalTime: z.string().describe('Estimated arrival time for the delivery'),
          reason: z.string().describe('Reason for including the delivery to the route')
        })
      ).describe('List of deliveries in this route and the estimated arrival times.')
    })
  ).describe('The routes prioritized based on maximizing profitability and considering constraints.'),
});
export type SuggestRoutePrioritizationOutput = z.infer<typeof SuggestRoutePrioritizationOutputSchema>;

export async function suggestRoutePrioritization(input: SuggestRoutePrioritizationInput): Promise<SuggestRoutePrioritizationOutput> {
  return suggestRoutePrioritizationFlow(input);
}

const suggestRoutePrioritizationPrompt = ai.definePrompt({
  name: 'suggestRoutePrioritizationPrompt',
  input: {schema: SuggestRoutePrioritizationInputSchema},
  output: {schema: SuggestRoutePrioritizationOutputSchema},
  prompt: `You are an expert route planning assistant. Your task is to suggest a route prioritization strategy that maximizes profitability, considering delivery priorities and time windows, so that the most valuable deliveries are completed efficiently.

  Here are the delivery details:
  {{#each deliveries}}
  - Delivery ID: {{this.deliveryId}}, Priority: {{this.priority}}, Time Window: {{this.timeWindowStart}} - {{this.timeWindowEnd}}, Profit: {{this.profit}}, Location: {{this.location}}
  {{/each}}

  The vehicle capacity is: {{vehicleCapacity}} and the number of vehicles available are: {{totalVehicles}}.

  Based on this information, provide a strategy explanation and the prioritized routes.
  Ensure that routes do not exceed vehicle capacity and respect time windows.
  Also include the reason for including each delivery to the route.

  Prioritize high-profit deliveries within their respective time windows, assign delivery to vehicles optimally based on the location
  and number of vehicles.

  Return your answer in JSON format.
  `,
});

const suggestRoutePrioritizationFlow = ai.defineFlow(
  {
    name: 'suggestRoutePrioritizationFlow',
    inputSchema: SuggestRoutePrioritizationInputSchema,
    outputSchema: SuggestRoutePrioritizationOutputSchema,
  },
  async input => {
    const {output} = await suggestRoutePrioritizationPrompt(input);
    return output!;
  }
);
