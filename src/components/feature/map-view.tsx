'use client';
import React, { useEffect, useRef, useState, memo } from 'react';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Wrapper } from "@googlemaps/react-wrapper";
import { MAPS_API_KEY } from '@/lib/config';

interface MapViewProps {
  locations?: string[];
}

function MapViewComponent({ locations }: MapViewProps) {
  return (
    <Wrapper apiKey={MAPS_API_KEY} libraries={["marker", "geocoding"]}>
      <Map locations={locations} />
    </Wrapper>
  );
}

function Map({ locations }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (mapRef.current) {
        setMap(new window.google.maps.Map(mapRef.current, {
            center: { lat: 28.6139, lng: 77.2090 },
            zoom: 10,
        }));
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (map && locations && locations.length > 0) {
        const geocoder = new google.maps.Geocoder();
        const bounds = new google.maps.LatLngBounds();
        let markers: google.maps.Marker[] = [];

        locations.forEach((location) => {
            if (!location) return;
            geocoder.geocode({ address: location }, (results, status) => {
                if (status === 'OK' && results) {
                    const marker = new google.maps.marker.AdvancedMarkerElement({
                        map: map,
                        position: results[0].geometry.location,
                        title: location,
                    });
                    bounds.extend(results[0].geometry.location);
                    map.fitBounds(bounds);
                } else {
                    console.warn(`Geocode was not successful for the following reason: ${status}`);
                }
            });
        });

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

  if (error) {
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
