import React, { useState, useEffect } from 'react';
import './LayerControl.css';

interface Layer {
  id: string;
  name: string;
  icon?: string;
  type: 'overlay' | 'base';
  description?: string;
  public: boolean;
  enabled?: boolean;
  requiredRole?: string;
  count?: number;
}

interface LayerControlProps {
  map: maplibregl.Map | null;
  userRole?: string;
  onLayerToggle?: (layerId: string, enabled: boolean) => void;
  onBaseMapChange?: (baseMap: 'osm' | 'satellite' | 'terrain') => void;
}

const LayerControl: React.FC<LayerControlProps> = ({ map, userRole = 'guest', onLayerToggle, onBaseMapChange }) => {
  const [layers, setLayers] = useState<Layer[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedBaseMap, setSelectedBaseMap] = useState<'osm' | 'satellite' | 'terrain'>('terrain');

  useEffect(() => {
    initializeLayers();
  }, [userRole]);

  const initializeLayers = () => {
    // Define available layers based on user role
    const availableLayers: Layer[] = [
      // Public layers
      {
        id: 'vendors',
        name: 'Vendor Booths',
        icon: '🏪',
        type: 'overlay',
        description: '17 vendor locations (location accuracy may vary)',
        public: true,
        enabled: true,
        count: 17
      },
      {
        id: 'pois',
        name: 'Points of Interest',
        icon: 'ℹ️',
        type: 'overlay',
        description: 'Restrooms, stages, info booths',
        public: true,
        enabled: true,
        count: 21
      },
      {
        id: 'parking',
        name: 'Parking Areas',
        icon: '🅿️',
        type: 'overlay',
        description: 'Public and staff parking',
        public: true,
        enabled: true,
        count: 6
      },
      {
        id: 'campsites',
        name: 'Camping Areas',
        icon: '⛺',
        type: 'overlay',
        description: 'All camping zones',
        public: true,
        enabled: true,
        count: 5
      }
    ];

    // Add staff-only layers if user has appropriate role
    if (userRole === 'staff' || userRole === 'lead' || userRole === 'admin' || userRole === 'developer') {
      availableLayers.push(
        {
          id: 'staff-parking',
          name: 'Staff Parking',
          icon: '🚗',
          type: 'overlay',
          description: 'Staff-only parking areas',
          public: false,
          requiredRole: 'staff',
          enabled: false
        },
        {
          id: 'security',
          name: 'Security Posts',
          icon: '👮',
          type: 'overlay',
          description: 'Security locations',
          public: false,
          requiredRole: 'staff',
          enabled: false
        },
        {
          id: 'medical',
          name: 'Medical Stations',
          icon: '🚑',
          type: 'overlay',
          description: 'Medical and first aid',
          public: false,
          requiredRole: 'staff',
          enabled: false
        }
      );
    }

    setLayers(availableLayers);
    setLoading(false);
  };

  const toggleLayer = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId);
    if (!layer) return;

    const newEnabled = !layer.enabled;

    // Update state
    setLayers(prevLayers =>
      prevLayers.map(l =>
        l.id === layerId ? { ...l, enabled: newEnabled } : l
      )
    );

    // Notify parent component to handle visibility changes
    if (onLayerToggle) {
      onLayerToggle(layerId, newEnabled);
    }

    // Toggle visibility on map layers and markers
    if (map) {
      switch (layerId) {
        case 'vendors':
          // Toggle vendor markers
          const vendorMarkers = document.querySelectorAll('.vendor-marker');
          vendorMarkers.forEach(marker => {
            (marker as HTMLElement).style.display = newEnabled ? 'flex' : 'none';
          });
          break;

        case 'pois':
          // Toggle POI markers
          const poiMarkers = document.querySelectorAll('.poi-marker');
          poiMarkers.forEach(marker => {
            (marker as HTMLElement).style.display = newEnabled ? 'flex' : 'none';
          });
          break;

        case 'parking':
          // Toggle parking markers and polygons
          const parkingMarkers = document.querySelectorAll('.parking-marker');
          parkingMarkers.forEach(marker => {
            (marker as HTMLElement).style.display = newEnabled ? 'flex' : 'none';
          });
          // Toggle parking polygons
          for (let i = 1; i <= 6; i++) {
            if (map.getLayer(`parking-fill-p${i}`)) {
              map.setLayoutProperty(`parking-fill-p${i}`, 'visibility', newEnabled ? 'visible' : 'none');
            }
            if (map.getLayer(`parking-outline-p${i}`)) {
              map.setLayoutProperty(`parking-outline-p${i}`, 'visibility', newEnabled ? 'visible' : 'none');
            }
          }
          break;

        case 'campsites':
          // Toggle campsite markers
          const campsiteMarkers = document.querySelectorAll('.campsite-marker');
          campsiteMarkers.forEach(marker => {
            (marker as HTMLElement).style.display = newEnabled ? 'flex' : 'none';
          });
          break;

        case 'staff-parking':
          // Toggle staff parking visibility
          if (map.getLayer('parking-fill-p4')) {
            map.setLayoutProperty('parking-fill-p4', 'visibility', newEnabled ? 'visible' : 'none');
            map.setLayoutProperty('parking-outline-p4', 'visibility', newEnabled ? 'visible' : 'none');
          }
          break;

        case 'security':
          // Toggle security POIs
          const securityMarkers = document.querySelectorAll('.poi-marker');
          securityMarkers.forEach(marker => {
            const parentEl = marker.parentElement?.parentElement;
            if (parentEl && marker.innerHTML === '👮') {
              (marker as HTMLElement).style.display = newEnabled ? 'flex' : 'none';
            }
          });
          break;

        case 'medical':
          // Toggle medical POIs
          const medicalMarkers = document.querySelectorAll('.poi-marker');
          medicalMarkers.forEach(marker => {
            if (marker.innerHTML === '🏥' || marker.innerHTML === '🚑') {
              (marker as HTMLElement).style.display = newEnabled ? 'flex' : 'none';
            }
          });
          break;
      }
    }
  };

  const getCategoryForLayer = (layer: Layer): string => {
    if (layer.public) return 'Public';
    if (layer.requiredRole === 'staff') {
      if (layer.id === 'emergency') return 'Emergency';
      return 'Staff Only';
    }
    return 'Restricted';
  };

  const groupedLayers = layers.reduce((acc, layer) => {
    const category = getCategoryForLayer(layer);
    if (!acc[category]) acc[category] = [];
    acc[category].push(layer);
    return acc;
  }, {} as Record<string, Layer[]>);

  if (loading) {
    return (
      <div className="layer-control">
        <div className="layer-control-header">
          <span className="layer-control-icon">🗺️</span>
          <span>Loading layers...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`layer-control ${isExpanded ? 'expanded' : ''}`}>
      <div
        className="layer-control-header"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="layer-control-icon">🗺️</span>
        <span>Map Layers</span>
        <span className="layer-control-toggle">
          {isExpanded ? '▼' : '▶'}
        </span>
      </div>

      {isExpanded && (
        <div className="layer-control-content">
          {/* Base Map Selector */}
          <div className="layer-category">
            <h4 className="layer-category-title">Base Map</h4>
            <div className="base-map-options">
              <label className="layer-checkbox">
                <input
                  type="radio"
                  name="baseMap"
                  value="osm"
                  checked={selectedBaseMap === 'osm'}
                  onChange={() => {
                    setSelectedBaseMap('osm');
                    if (onBaseMapChange) onBaseMapChange('osm');
                  }}
                />
                <span style={{ marginRight: '8px', fontSize: '16px' }}>🗺️</span>
                <span className="layer-name">Street Map</span>
              </label>
              <label className="layer-checkbox">
                <input
                  type="radio"
                  name="baseMap"
                  value="satellite"
                  checked={selectedBaseMap === 'satellite'}
                  onChange={() => {
                    setSelectedBaseMap('satellite');
                    if (onBaseMapChange) onBaseMapChange('satellite');
                  }}
                />
                <span style={{ marginRight: '8px', fontSize: '16px' }}>🛰️</span>
                <span className="layer-name">Satellite</span>
              </label>
              <label className="layer-checkbox">
                <input
                  type="radio"
                  name="baseMap"
                  value="terrain"
                  checked={selectedBaseMap === 'terrain'}
                  onChange={() => {
                    setSelectedBaseMap('terrain');
                    if (onBaseMapChange) onBaseMapChange('terrain');
                  }}
                />
                <span style={{ marginRight: '8px', fontSize: '16px' }}>⛰️</span>
                <span className="layer-name">Terrain</span>
              </label>
            </div>
          </div>

          {/* Layer Categories */}
          {Object.entries(groupedLayers).map(([category, categoryLayers]) => {
            // Filter out vendor layer if count is 0 (no matches on map)
            const visibleLayers = categoryLayers.filter(layer => {
              if (layer.id === 'vendors' && layer.count === 0) {
                return false;
              }
              return true;
            });

            if (visibleLayers.length === 0) return null;

            return (
              <div key={category} className="layer-category">
                <h4 className="layer-category-title">{category}</h4>
                {visibleLayers.map(layer => (
                  <div key={layer.id} className="layer-item">
                    <label className="layer-checkbox">
                      <input
                        type="checkbox"
                        checked={layer.enabled || false}
                        onChange={() => toggleLayer(layer.id)}
                      />
                      <span style={{ marginRight: '8px', fontSize: '16px' }}>
                        {layer.icon || '📍'}
                      </span>
                      <span className="layer-name">
                        {layer.name}
                        {layer.count && (
                          <span style={{
                            marginLeft: '8px',
                            fontSize: '12px',
                            color: '#666',
                            fontWeight: 'normal'
                          }}>
                            ({layer.count})
                          </span>
                        )}
                      </span>
                    </label>
                    {layer.description && (
                      <span className="layer-description">{layer.description}</span>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LayerControl;