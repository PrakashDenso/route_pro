import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, Package, PackageCheck, AlertCircle, Clock, MapPin } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

type CapacitatedDelivery = {
  id: string;
  size: number;
  priority: number;
}

type PrioritizedDelivery = {
  deliveryId: string;
  estimatedArrivalTime: string;
  reason: string;
}

type DeliveryData = 
  | { type: 'capacitated', deliveries: CapacitatedDelivery[] }
  | { type: 'prioritized', deliveries: PrioritizedDelivery[] }

interface RouteReportCardProps {
  vehicleId: string;
  vehicleData?: { capacity: number };
  deliveryData: DeliveryData;
}

export default function RouteReportCard({ vehicleId, vehicleData, deliveryData }: RouteReportCardProps) {

  const renderCapacitatedContent = () => {
    const deliveries = deliveryData.deliveries as CapacitatedDelivery[];
    const totalSize = deliveries.reduce((acc, d) => acc + d.size, 0);
    const capacity = vehicleData?.capacity ?? 0;
    const utilization = capacity > 0 ? (totalSize / capacity) * 100 : 0;

    return (
      <div>
        {vehicleData && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium">Capacity Utilization</span>
              <span className="text-sm font-bold">{totalSize} / {capacity}</span>
            </div>
            <Progress value={utilization} className={utilization > 100 ? "bg-destructive" : ""} />
            {utilization > 100 && <p className="text-xs text-destructive mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Over capacity!</p>}
          </div>
        )}
        <h4 className="font-medium mb-2">Assigned Deliveries:</h4>
        <ul className="space-y-2">
          {deliveries.map(d => (
            <li key={d.id} className="text-sm flex items-center justify-between p-2 bg-muted/50 rounded-md">
              <span className="font-semibold flex items-center gap-2"><PackageCheck className="h-4 w-4 text-primary" /> {d.id}</span>
              <div className="flex items-center gap-4">
                <span>Size: {d.size}</span>
                <span>Priority: {d.priority}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const renderPrioritizedContent = () => {
    const deliveries = deliveryData.deliveries as PrioritizedDelivery[];
    return (
      <ul className="space-y-3">
        {deliveries.map((d, index) => (
          <li key={d.deliveryId}>
             <div className="flex flex-col text-sm p-2 bg-muted/50 rounded-md">
                <div className="flex items-center justify-between font-semibold">
                    <span className="flex items-center gap-2"><Package className="h-4 w-4 text-primary" /> {d.deliveryId}</span>
                    <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> {d.estimatedArrivalTime}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 pl-6">{d.reason}</p>
            </div>
            {index < deliveries.length -1 && <div className="h-4 border-l-2 border-dashed border-primary/50 ml-4"></div>}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Card className="w-full shadow-md hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="text-primary" />
          Vehicle: {vehicleId}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {deliveryData.type === 'capacitated' ? renderCapacitatedContent() : renderPrioritizedContent()}
      </CardContent>
    </Card>
  );
}
