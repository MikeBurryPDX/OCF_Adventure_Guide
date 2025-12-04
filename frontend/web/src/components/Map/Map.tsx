import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './Map.css';
import {
  OCF_BOUNDS,
  MAP_STYLES,
  SAMPLE_VENDORS,
  SAMPLE_POIS,
  SAMPLE_PARKING,
  SAMPLE_CAMPSITES,
  POI_ICONS,
  VENDOR_CATEGORIES
} from '../../config/mapConfig';

interface MapProps {
  onFeatureClick?: (feature: any) => void;
  selectedFeature?: any;
  baseMap?: 'osm' | 'satellite' | 'terrain';
}

const Map = forwardRef<any, MapProps>(({ onFeatureClick, selectedFeature, baseMap = 'osm' }, ref) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(OCF_BOUNDS.defaultZoom);
  const [currentCenter, setCurrentCenter] = useState<[number, number]>(OCF_BOUNDS.center);

  // Expose map instance through ref
  useImperativeHandle(ref, () => map.current, [mapLoaded]);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Initialize map with selected style
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_STYLES[baseMap || 'osm'] as any,
      center: currentCenter,
      zoom: currentZoom,
      maxBounds: OCF_BOUNDS.bounds,
      minZoom: OCF_BOUNDS.minZoom,
      maxZoom: OCF_BOUNDS.maxZoom
    });

    // Add navigation controls
    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    // Add geolocation control
    map.current.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true
        },
        trackUserLocation: true
      }),
      'top-right'
    );

    // Add scale control
    map.current.addControl(
      new maplibregl.ScaleControl({
        maxWidth: 100,
        unit: 'imperial'
      }),
      'bottom-left'
    );

    // Handle map load event
    map.current.on('load', () => {
      setMapLoaded(true);

      // Add vendor booth markers
      SAMPLE_VENDORS.forEach(vendor => {
        const el = document.createElement('div');
        el.className = 'vendor-marker';
        el.innerHTML = (VENDOR_CATEGORIES as any)[vendor.category]?.icon || '📦';
        el.style.fontSize = '24px';
        el.style.cursor = 'pointer';

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(vendor.coordinates as [number, number])
          .setPopup(
            new maplibregl.Popup({ offset: 25 })
              .setHTML(`
                <div class="map-popup">
                  <h3>${vendor.name}</h3>
                  <p><strong>Booth:</strong> ${vendor.booth_number}</p>
                  <p><strong>Category:</strong> ${vendor.category}</p>
                  <p>${vendor.description}</p>
                  <p><strong>Hours:</strong> ${vendor.hours}</p>
                </div>
              `)
          )
          .addTo(map.current!);

        markers.current.push(marker);

        el.addEventListener('click', () => {
          if (onFeatureClick) {
            onFeatureClick({ ...vendor, itemType: 'vendor', coordinates: vendor.coordinates });
          }
        });
      });

      // Add POI markers
      SAMPLE_POIS.forEach(poi => {
        const el = document.createElement('div');
        el.className = 'poi-marker';
        el.innerHTML = (POI_ICONS as any)[poi.type] || 'ℹ️';
        el.style.fontSize = '20px';
        el.style.cursor = 'pointer';

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(poi.coordinates as [number, number])
          .setPopup(
            new maplibregl.Popup({ offset: 25 })
              .setHTML(`
                <div class="map-popup">
                  <h3>${poi.name}</h3>
                  <p><strong>Type:</strong> ${poi.type}</p>
                </div>
              `)
          )
          .addTo(map.current!);

        markers.current.push(marker);

        el.addEventListener('click', () => {
          if (onFeatureClick) {
            onFeatureClick({ ...poi, itemType: 'poi', coordinates: poi.coordinates });
          }
        });
      });

      // Add parking area polygons
      SAMPLE_PARKING.forEach(parking => {
        if (parking.polygon) {
          // Add polygon source
          map.current!.addSource(`parking-${parking.id}`, {
            type: 'geojson',
            data: {
              type: 'Feature',
              geometry: {
                type: 'Polygon',
                coordinates: [parking.polygon]
              },
              properties: parking
            }
          });

          // Add fill layer
          map.current!.addLayer({
            id: `parking-fill-${parking.id}`,
            type: 'fill',
            source: `parking-${parking.id}`,
            paint: {
              'fill-color': parking.type === 'staff' ? '#FFD93D' : '#4ECDC4',
              'fill-opacity': 0.3
            }
          });

          // Add outline layer
          map.current!.addLayer({
            id: `parking-outline-${parking.id}`,
            type: 'line',
            source: `parking-${parking.id}`,
            paint: {
              'line-color': parking.type === 'staff' ? '#FFD93D' : '#4ECDC4',
              'line-width': 2
            }
          });
        }

        // Add parking label marker
        const el = document.createElement('div');
        el.className = 'parking-marker';
        el.innerHTML = '🅿️';
        el.style.fontSize = '24px';
        el.style.cursor = 'pointer';

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(parking.coordinates as [number, number])
          .setPopup(
            new maplibregl.Popup({ offset: 25 })
              .setHTML(`
                <div class="map-popup">
                  <h3>${parking.name}</h3>
                  <p><strong>Type:</strong> ${parking.type}</p>
                  <p><strong>Capacity:</strong> ${parking.capacity} spaces</p>
                  ${parking.current !== undefined ? `<p><strong>Available:</strong> ${parking.capacity - parking.current} spaces</p>` : ''}
                  ${parking.price ? `<p><strong>Price:</strong> ${parking.price}</p>` : ''}
                </div>
              `)
          )
          .addTo(map.current!);

        markers.current.push(marker);

        el.addEventListener('click', () => {
          if (onFeatureClick) {
            onFeatureClick({ ...parking, itemType: 'parking', coordinates: parking.coordinates });
          }
        });
      });

      // Add campsite markers
      SAMPLE_CAMPSITES.forEach(campsite => {
        const el = document.createElement('div');
        el.className = 'campsite-marker';
        el.innerHTML = '⛺';
        el.style.fontSize = '24px';
        el.style.cursor = 'pointer';

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat(campsite.coordinates as [number, number])
          .setPopup(
            new maplibregl.Popup({ offset: 25 })
              .setHTML(`
                <div class="map-popup">
                  <h3>${campsite.name}</h3>
                  <p><strong>Type:</strong> ${campsite.type}</p>
                  <p><strong>Capacity:</strong> ${campsite.capacity} sites</p>
                  <p><strong>Price:</strong> ${campsite.price}</p>
                  ${campsite.amenities ? `<p><strong>Amenities:</strong> ${campsite.amenities.join(', ')}</p>` : ''}
                  ${campsite.rules ? `<p><strong>Rules:</strong> ${campsite.rules}</p>` : ''}
                </div>
              `)
          )
          .addTo(map.current!);

        markers.current.push(marker);

        el.addEventListener('click', () => {
          if (onFeatureClick) {
            onFeatureClick({ ...campsite, itemType: 'campsite', coordinates: campsite.coordinates });
          }
        });
      });
    });

    // Track map movement
    map.current.on('move', () => {
      if (map.current) {
        setCurrentZoom(map.current.getZoom());
        const center = map.current.getCenter();
        setCurrentCenter([center.lng, center.lat]);
      }
    });

    // Cleanup on unmount
    return () => {
      markers.current.forEach(marker => marker.remove());
      markers.current = [];
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Handle base map changes
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Update map style when baseMap prop changes
    const newStyle = MAP_STYLES[baseMap || 'osm'];
    if (newStyle) {
      map.current.setStyle(newStyle as any);

      // Re-add markers after style change
      map.current.once('styledata', () => {
        // Re-add parking polygons since they are added as layers
        SAMPLE_PARKING.forEach(parking => {
          if (parking.polygon && !map.current!.getSource(`parking-${parking.id}`)) {
            map.current!.addSource(`parking-${parking.id}`, {
              type: 'geojson',
              data: {
                type: 'Feature',
                geometry: {
                  type: 'Polygon',
                  coordinates: [parking.polygon]
                },
                properties: parking
              }
            });

            map.current!.addLayer({
              id: `parking-fill-${parking.id}`,
              type: 'fill',
              source: `parking-${parking.id}`,
              paint: {
                'fill-color': parking.type === 'staff' ? '#FFD93D' : '#4ECDC4',
                'fill-opacity': 0.3
              }
            });

            map.current!.addLayer({
              id: `parking-outline-${parking.id}`,
              type: 'line',
              source: `parking-${parking.id}`,
              paint: {
                'line-color': parking.type === 'staff' ? '#FFD93D' : '#4ECDC4',
                'line-width': 2
              }
            });
          }
        });
      });
    }
  }, [baseMap, mapLoaded]);

  // Handle selected feature changes
  useEffect(() => {
    if (!map.current || !mapLoaded || !selectedFeature) return;

    // Fly to selected feature
    if (selectedFeature.coordinates) {
      map.current.flyTo({
        center: selectedFeature.coordinates,
        zoom: 18,
        duration: 1000
      });

      // Add marker for selected feature
      new maplibregl.Marker({ color: '#FF6B6B' })
        .setLngLat(selectedFeature.coordinates)
        .addTo(map.current);
    }
  }, [selectedFeature, mapLoaded]);


  return (
    <div className="map-container">
      <div ref={mapContainer} className="map" />

      {/* Map info overlay */}
      <div className="map-info">
        <div className="map-coordinates">
          Lat: {currentCenter[1].toFixed(4)}, Lng: {currentCenter[0].toFixed(4)} | Zoom: {currentZoom.toFixed(1)}
        </div>
      </div>
    </div>
  );
});

Map.displayName = 'Map';

export default Map;