import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Typography,
  Divider,
  Collapse,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Button,
  Badge
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  LocationOn as LocationIcon,
  Store as StoreIcon,
  LocalParking as ParkingIcon,
  Terrain as TerrainIcon
} from '@mui/icons-material';
import {
  SAMPLE_VENDORS,
  SAMPLE_POIS,
  SAMPLE_PARKING,
  SAMPLE_CAMPSITES,
  VENDOR_CATEGORIES,
  POI_ICONS
} from '../../config/mapConfig';

interface MapSearchProps {
  onResultClick: (item: any) => void;
  onSearchChange?: (results: any[]) => void;
}

const MapSearch: React.FC<MapSearchProps> = ({ onResultClick, onSearchChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['vendor', 'poi', 'parking', 'campsite']);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [filteredResults, setFilteredResults] = useState<any[]>([]);

  // Get all searchable items
  const getAllItems = useCallback(() => {
    const items: any[] = [];

    // Add vendors
    SAMPLE_VENDORS.forEach(vendor => {
      items.push({
        ...vendor,
        itemType: 'vendor',
        displayName: vendor.name,
        displayCategory: vendor.category,
        icon: (VENDOR_CATEGORIES as any)[vendor.category]?.icon || '📦',
        searchText: `${vendor.name} ${vendor.category} ${vendor.booth_number} ${vendor.description} ${vendor.tags?.join(' ')}`.toLowerCase()
      });
    });

    // Add POIs
    SAMPLE_POIS.forEach(poi => {
      items.push({
        ...poi,
        itemType: 'poi',
        displayName: poi.name,
        displayCategory: poi.type,
        icon: (POI_ICONS as any)[poi.type] || 'ℹ️',
        searchText: `${poi.name} ${poi.type}`.toLowerCase()
      });
    });

    // Add parking
    SAMPLE_PARKING.forEach(parking => {
      const available = parking.capacity - (parking.current || 0);
      items.push({
        ...parking,
        itemType: 'parking',
        displayName: parking.name,
        displayCategory: `Parking (${available}/${parking.capacity} available)`,
        icon: '🅿️',
        searchText: `${parking.name} parking ${parking.type}`.toLowerCase()
      });
    });

    // Add campsites
    SAMPLE_CAMPSITES.forEach(campsite => {
      items.push({
        ...campsite,
        itemType: 'campsite',
        displayName: campsite.name,
        displayCategory: `Campsite - ${campsite.type}`,
        icon: '⛺',
        searchText: `${campsite.name} camping ${campsite.type} ${campsite.amenities?.join(' ')}`.toLowerCase()
      });
    });

    return items;
  }, []);

  // Perform search
  useEffect(() => {
    const allItems = getAllItems();
    let results = allItems;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(item =>
        item.searchText.includes(query)
      );
    }

    // Filter by selected types
    if (selectedTypes.length > 0) {
      results = results.filter(item =>
        selectedTypes.includes(item.itemType)
      );
    }

    // Filter by categories (for vendors)
    if (selectedCategories.length > 0) {
      results = results.filter(item =>
        item.itemType !== 'vendor' || selectedCategories.includes(item.category)
      );
    }

    setSearchResults(results);
    setFilteredResults(results);

    // Notify parent component
    if (onSearchChange) {
      onSearchChange(results);
    }
  }, [searchQuery, selectedTypes, selectedCategories, getAllItems, onSearchChange]);

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSelectedTypes(['vendor', 'poi', 'parking', 'campsite']);
  };

  const handleTypeToggle = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const getItemIcon = (item: any) => {
    switch (item.itemType) {
      case 'vendor':
        return <StoreIcon />;
      case 'poi':
        return <LocationIcon />;
      case 'parking':
        return <ParkingIcon />;
      case 'campsite':
        return <TerrainIcon />;
      default:
        return <LocationIcon />;
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Search Input */}
      <TextField
        fullWidth
        placeholder="Search vendors, locations, parking..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {searchQuery && (
                <IconButton size="small" onClick={handleClearSearch}>
                  <ClearIcon />
                </IconButton>
              )}
              <IconButton
                size="small"
                onClick={() => setShowFilters(!showFilters)}
                color={showFilters ? 'primary' : 'default'}
              >
                <Badge badgeContent={selectedCategories.length} color="secondary">
                  <FilterIcon />
                </Badge>
              </IconButton>
            </InputAdornment>
          )
        }}
      />

      {/* Filters */}
      <Collapse in={showFilters}>
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Location Types
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            <Chip
              label="Vendors"
              color={selectedTypes.includes('vendor') ? 'primary' : 'default'}
              onClick={() => handleTypeToggle('vendor')}
              icon={<StoreIcon />}
            />
            <Chip
              label="POIs"
              color={selectedTypes.includes('poi') ? 'primary' : 'default'}
              onClick={() => handleTypeToggle('poi')}
              icon={<LocationIcon />}
            />
            <Chip
              label="Parking"
              color={selectedTypes.includes('parking') ? 'primary' : 'default'}
              onClick={() => handleTypeToggle('parking')}
              icon={<ParkingIcon />}
            />
            <Chip
              label="Camping"
              color={selectedTypes.includes('campsite') ? 'primary' : 'default'}
              onClick={() => handleTypeToggle('campsite')}
              icon={<TerrainIcon />}
            />
          </Box>

          {selectedTypes.includes('vendor') && (
            <>
              <Typography variant="subtitle2" gutterBottom>
                Vendor Categories
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {Object.keys(VENDOR_CATEGORIES).map(category => (
                  <Chip
                    key={category}
                    label={category}
                    size="small"
                    color={selectedCategories.includes(category) ? 'primary' : 'default'}
                    onClick={() => handleCategoryToggle(category)}
                  />
                ))}
              </Box>
            </>
          )}
        </Box>
      </Collapse>

      <Divider sx={{ my: 2 }} />

      {/* Results Count */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {filteredResults.length} results found
      </Typography>

      {/* Search Results */}
      <List sx={{ flex: 1, overflow: 'auto' }}>
        {filteredResults.map((item, index) => (
          <ListItem
            key={`${item.itemType}-${item.id}`}
            button
            onClick={() => onResultClick(item)}
            sx={{
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            <ListItemIcon>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white'
                }}
              >
                {item.icon}
              </Box>
            </ListItemIcon>
            <ListItemText
              primary={item.displayName}
              secondary={
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {item.displayCategory}
                  </Typography>
                  {item.booth_number && (
                    <Chip
                      label={item.booth_number}
                      size="small"
                      sx={{ ml: 1, height: 16 }}
                    />
                  )}
                  {item.price && (
                    <Chip
                      label={item.price}
                      size="small"
                      color="success"
                      sx={{ ml: 1, height: 16 }}
                    />
                  )}
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>

      {filteredResults.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 3 }}>
          <Typography variant="body2" color="text.secondary">
            No results found. Try adjusting your search or filters.
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default MapSearch;