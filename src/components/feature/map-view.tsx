'use client';
import React, { useEffect, useRef, useState, memo } from 'react';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface MapViewProps {
  locations?: string[];
}

declare global {
  interface Window {
    mapmyindia: any;
  }
}

function MapViewComponent({ locations }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 50; // Try for 5 seconds

    const checkMapMyIndia = () => {
      if (window.mapmyindia && window.mapmyindia.Map) {
        setIsMapLoaded(true);
        setLoading(false);
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(checkMapMyIndia, 100);
      } else {
        setLoading(false); // Stop loading if map doesn't appear
      }
    };
    checkMapMyIndia();
  }, []);

  useEffect(() => {
    if (isMapLoaded && mapRef.current && !map) {
      try {
        const newMap = new window.mapmyindia.Map(mapRef.current, {
          center: [28.6139, 77.2090], // Default center to Delhi, India
          zoom: 10,
          panControl: true,
          zoomControl: true,
        });
        setMap(newMap);
      } catch (error) {
        console.error("Failed to initialize MapmyIndia map:", error);
      }
    }
  }, [isMapLoaded, map]);

  // For prototype purposes, we will not be drawing markers/routes as it requires geocoding API calls.
  // This is a placeholder to show where that logic would go.
  useEffect(() => {
    if (map && locations && locations.length > 0) {
      // Future implementation:
      // 1. Create a markers array.
      // 2. Loop through `locations`.
      // 3. For each location, use MapmyIndia's Geocoding API to get lat/lng.
      // 4. Create a `new window.mapmyindia.Marker` for each location.
      // 5. Add markers to the map.
      // 6. Optionally, use the Routing API to draw a path between markers.
    }
  }, [map, locations]);
  
  if (loading) {
      return (
          <div className="flex items-center justify-center bg-muted rounded-lg" style={{ height: '400px' }}>
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="ml-2 text-muted-foreground">Loading Map...</p>
          </div>
      )
  }

  if (!isMapLoaded) {
    return (
        <div className="flex items-center justify-center bg-destructive/10 text-destructive rounded-lg" style={{ height: '400px' }}>
            <p>Failed to load map. Please check your API key.</p>
        </div>
    )
  }

  return (
    <Card className="overflow-hidden">
      <div ref={mapRef} style={{ width: '100%', height: '400px' }} />
    </Card>
  );
}

export default memo(MapViewComponent);
