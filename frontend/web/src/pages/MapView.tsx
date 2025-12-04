import React, { useState, useRef } from 'react';
import Map from '../components/Map/Map';
import LayerControl from '../components/Map/LayerControl';
import MapSearch from '../components/Map/MapSearch';
import SearchBar from '../components/Search/SearchBar';
import SearchResults, { SearchResult } from '../components/Search/SearchResults';
import { IconButton, Paper, Drawer, Box } from '@mui/material';
import { Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import './MapView.css';

const MapView: React.FC = () => {
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchPanelOpen, setSearchPanelOpen] = useState(true);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string>('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [baseMap, setBaseMap] = useState<'osm' | 'satellite' | 'terrain'>('terrain');
  const mapRef = useRef<any>(null);

  const handleFeatureClick = (feature: any) => {
    setSelectedFeature(feature);
    setSidebarOpen(true);
  };

  const handleSearch = async (query: string, options?: any) => {
    setSearchLoading(true);
    setSearchError('');
    setShowSearchResults(true);

    try {
      const params = new URLSearchParams({
        q: query,
        limit: '20',
        offset: '0'
      });

      if (options?.types?.length > 0) {
        params.append('types', options.types.join(','));
      }
      if (options?.categories?.length > 0) {
        params.append('categories', options.categories.join(','));
      }
      if (options?.location) {
        params.append('lat', options.location.lat.toString());
        params.append('lng', options.location.lng.toString());
        if (options.location.radius) {
          params.append('radius', options.location.radius.toString());
        }
      }

      const response = await fetch(
        `/api/search?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.data.results || []);
      } else {
        setSearchError('Failed to perform search');
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('An error occurred while searching');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchResultClick = (result: SearchResult) => {
    if (result.location && mapRef.current) {
      // Fly to the result location on the map
      mapRef.current.flyTo({
        center: [result.location.lng, result.location.lat],
        zoom: 18,
        duration: 1000
      });

      // Set as selected feature
      setSelectedFeature({
        properties: {
          name: result.name,
          category: result.category,
          subcategory: result.subcategory,
          description: result.description,
          ...result.metadata
        },
        coordinates: [result.location.lng, result.location.lat]
      });
      setSidebarOpen(true);
    }
  };

  const handleMapSearchResultClick = (item: any) => {
    if (item.coordinates && mapRef.current) {
      // Fly to the location on the map
      mapRef.current.flyTo({
        center: item.coordinates,
        zoom: 18,
        duration: 1000
      });

      // Set as selected feature
      setSelectedFeature({
        ...item,
        properties: {
          name: item.displayName || item.name,
          category: item.displayCategory || item.category,
          ...item
        },
        coordinates: item.coordinates
      });
      setSidebarOpen(true);

      // Close search panel on mobile
      if (window.innerWidth < 768) {
        setSearchPanelOpen(false);
      }
    }
  };

  const handleBaseMapChange = (newBaseMap: 'osm' | 'satellite' | 'terrain') => {
    setBaseMap(newBaseMap);
  };

  const handleLayerToggle = (layerId: string, enabled: boolean) => {
    // Layer toggle is handled within LayerControl component
    console.log(`Layer ${layerId} toggled to ${enabled}`);
  };

  const renderFeatureDetails = () => {
    if (!selectedFeature) return null;

    // Handle both direct properties and nested properties structure
    const data = selectedFeature.properties || selectedFeature;
    const name = data.displayName || data.name || 'Location Details';

    return (
      <div className="feature-details">
        <h2>{name}</h2>

        {data.booth_number && (
          <div className="detail-item">
            <label>Booth Number:</label>
            <span>{data.booth_number}</span>
          </div>
        )}

        {data.category && (
          <div className="detail-item">
            <label>Category:</label>
            <span>{data.category}</span>
          </div>
        )}

        {data.displayCategory && (
          <div className="detail-item">
            <label>Type:</label>
            <span>{data.displayCategory}</span>
          </div>
        )}

        {data.type && !data.displayCategory && (
          <div className="detail-item">
            <label>Type:</label>
            <span>{data.type}</span>
          </div>
        )}

        {data.description && (
          <div className="detail-item">
            <label>Description:</label>
            <p>{data.description}</p>
          </div>
        )}

        {data.hours && (
          <div className="detail-item">
            <label>Hours:</label>
            <span>{data.hours}</span>
          </div>
        )}

        {data.price && (
          <div className="detail-item">
            <label>Price:</label>
            <span>{data.price}</span>
          </div>
        )}

        {data.capacity !== undefined && (
          <div className="detail-item">
            <label>Capacity:</label>
            <span>{data.capacity} {data.itemType === 'parking' ? 'spaces' : data.itemType === 'campsite' ? 'sites' : ''}</span>
          </div>
        )}

        {data.current !== undefined && (
          <div className="detail-item">
            <label>Current Occupancy:</label>
            <span>{data.current} / {data.capacity}</span>
          </div>
        )}

        {data.amenities && Array.isArray(data.amenities) && data.amenities.length > 0 && (
          <div className="detail-item">
            <label>Amenities:</label>
            <span>{data.amenities.join(', ')}</span>
          </div>
        )}

        {data.services && Array.isArray(data.services) && (
          <div className="detail-item">
            <label>Services:</label>
            <span>{data.services.join(', ')}</span>
          </div>
        )}

        {data.features && Array.isArray(data.features) && (
          <div className="detail-item">
            <label>Features:</label>
            <span>{data.features.join(', ')}</span>
          </div>
        )}

        {data.tags && Array.isArray(data.tags) && (
          <div className="detail-item">
            <label>Tags:</label>
            <span>{data.tags.join(', ')}</span>
          </div>
        )}

        {data.rules && (
          <div className="detail-item">
            <label>Rules:</label>
            <p>{data.rules}</p>
          </div>
        )}

        {data.phone && (
          <div className="detail-item">
            <label>Phone:</label>
            <span>{data.phone}</span>
          </div>
        )}

        {data.schedule && (
          <div className="detail-item">
            <label>Schedule:</label>
            <span>{data.schedule}</span>
          </div>
        )}

        {data.bank && (
          <div className="detail-item">
            <label>Bank:</label>
            <span>{data.bank}</span>
          </div>
        )}

        {data.cost && (
          <div className="detail-item">
            <label>Cost:</label>
            <span>{data.cost}</span>
          </div>
        )}

        {data.is_food_vendor && (
          <div className="badge-container">
            <span className="badge food">Food Vendor</span>
          </div>
        )}

        {selectedFeature.coordinates && (
          <div className="detail-item coordinates">
            <label>Coordinates:</label>
            <span>
              {selectedFeature.coordinates[1].toFixed(6)}, {selectedFeature.coordinates[0].toFixed(6)}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="map-view">
      {/* Search Panel */}
      <Drawer
        variant="persistent"
        anchor="left"
        open={searchPanelOpen}
        sx={{
          width: searchPanelOpen ? 350 : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 350,
            boxSizing: 'border-box',
            top: 'auto',
            height: 'calc(100vh - 64px)',
            marginTop: '64px'
          }
        }}
      >
        <Box sx={{ height: '100%', position: 'relative' }}>
          <IconButton
            onClick={() => setSearchPanelOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8, zIndex: 1 }}
          >
            <CloseIcon />
          </IconButton>
          <MapSearch
            onResultClick={handleMapSearchResultClick}
          />
        </Box>
      </Drawer>

      {/* Map Container */}
      <div className="map-main" style={{
        width: '100%',
        marginLeft: searchPanelOpen ? 350 : 0,
        transition: 'margin-left 0.3s'
      }}>
        {/* Toggle Search Panel Button */}
        {!searchPanelOpen && (
          <IconButton
            onClick={() => setSearchPanelOpen(true)}
            sx={{
              position: 'absolute',
              left: 10,
              top: 10,
              zIndex: 1000,
              backgroundColor: 'white',
              boxShadow: 2,
              '&:hover': {
                backgroundColor: 'white'
              }
            }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <Map
          ref={mapRef}
          onFeatureClick={handleFeatureClick}
          selectedFeature={selectedFeature}
          baseMap={baseMap}
        />
        <LayerControl
          map={mapRef.current}
          userRole="visitor"
          onBaseMapChange={handleBaseMapChange}
          onLayerToggle={handleLayerToggle}
        />

        {/* Quick Actions */}
        <div className="quick-actions" style={{
          right: sidebarOpen ? 420 : 20
        }}>
          <button
            className="action-btn"
            title="Toggle Search"
            onClick={() => setSearchPanelOpen(!searchPanelOpen)}
          >
            🔍
          </button>
          <button className="action-btn" title="Filter">
            🎯
          </button>
          <button className="action-btn" title="My Location" onClick={() => {
            if (mapRef.current && navigator.geolocation) {
              navigator.geolocation.getCurrentPosition((position) => {
                mapRef.current.flyTo({
                  center: [position.coords.longitude, position.coords.latitude],
                  zoom: 16
                });
              });
            }
          }}>
            📍
          </button>
        </div>
      </div>

      {/* Feature Details Sidebar */}
      <div className={`map-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>Details</h3>
          <button
            className="close-btn"
            onClick={() => setSidebarOpen(false)}
          >
            ✕
          </button>
        </div>
        <div className="sidebar-content">
          {renderFeatureDetails()}

          {!selectedFeature && (
            <div className="empty-state">
              <p>Click on any location on the map to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MapView;