import CapacitatedPlanning from "@/components/feature/capacitated-planning";
import Header from "@/components/feature/header";
import ProfitTimeOptimization from "@/components/feature/profit-time-optimization";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Tabs defaultValue="capacitated-planning" className="w-full">
            <TabsList className="grid w-full grid-cols-1 md:grid-cols-2">
              <TabsTrigger value="capacitated-planning">Capacitated Route Planning</TabsTrigger>
              <TabsTrigger value="profit-time-optimization">Profit & Time-Window Optimization</TabsTrigger>
            </TabsList>
            <TabsContent value="capacitated-planning">
              <Card>
                <CardHeader>
                  <CardTitle>Capacitated Route Planning</CardTitle>
                  <CardDescription>Optimize delivery placement into vehicles based on their capacity. The AI will find the best fit for your deliveries.</CardDescription>
                </CardHeader>
                <CardContent>
                  <CapacitatedPlanning />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="profit-time-optimization">
            <Card>
                <CardHeader>
                  <CardTitle>Profit & Time-Window Optimization</CardTitle>
                  <CardDescription>Plan routes that maximize profitability while respecting delivery priorities and time windows.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ProfitTimeOptimization />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
