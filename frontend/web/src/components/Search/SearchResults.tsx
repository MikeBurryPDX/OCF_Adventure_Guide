import React from 'react';
import './SearchResults.css';

export interface SearchResult {
  id: string;
  type: 'booth' | 'poi' | 'campsite' | 'parking';
  name: string;
  description?: string;
  category?: string;
  subcategory?: string;
  location?: {
    lat: number;
    lng: number;
  };
  distance?: number;
  relevance?: number;
  metadata?: any;
}

interface SearchResultsProps {
  results: SearchResult[];
  loading?: boolean;
  error?: string;
  onResultClick?: (result: SearchResult) => void;
  showMap?: boolean;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  loading = false,
  error,
  onResultClick,
  showMap = false
}) => {
  const getTypeIcon = (type: string): string => {
    switch (type) {
      case 'booth':
        return '🛍️';
      case 'poi':
        return '📍';
      case 'campsite':
        return '🏕️';
      case 'parking':
        return '🚗';
      default:
        return '📌';
    }
  };

  const getCategoryIcon = (category?: string): string => {
    if (!category) return '';

    switch (category.toLowerCase()) {
      case 'food':
        return '🍔';
      case 'crafts':
        return '🎨';
      case 'stage':
        return '🎭';
      case 'restroom':
        return '🚻';
      case 'medical':
        return '🏥';
      case 'water':
        return '💧';
      case 'atm':
        return '💰';
      default:
        return '';
    }
  };

  const formatDistance = (meters?: number): string => {
    if (!meters) return '';

    if (meters < 1000) {
      return `${Math.round(meters)}m away`;
    } else {
      return `${(meters / 1000).toFixed(1)}km away`;
    }
  };

  const handleResultClick = (result: SearchResult) => {
    if (onResultClick) {
      onResultClick(result);
    }
  };

  if (loading) {
    return (
      <div className="search-results loading">
        <div className="loading-spinner">
          <div className="spinner-large"></div>
          <p>Searching...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="search-results error">
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="search-results empty">
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <h3>No results found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      </div>
    );
  }

  return (
    <div className="search-results">
      <div className="results-header">
        <h3>Search Results</h3>
        <span className="results-count">{results.length} results</span>
      </div>

      <div className="results-list">
        {results.map((result) => (
          <div
            key={result.id}
            className="result-item"
            onClick={() => handleResultClick(result)}
          >
            <div className="result-icon">
              <span className="type-icon">{getTypeIcon(result.type)}</span>
              {result.category && (
                <span className="category-icon">
                  {getCategoryIcon(result.category)}
                </span>
              )}
            </div>

            <div className="result-content">
              <h4 className="result-name">{result.name}</h4>

              <div className="result-details">
                <span className="result-type">{result.type}</span>
                {result.category && (
                  <>
                    <span className="separator">•</span>
                    <span className="result-category">{result.category}</span>
                  </>
                )}
                {result.subcategory && (
                  <>
                    <span className="separator">•</span>
                    <span className="result-subcategory">
                      {result.subcategory}
                    </span>
                  </>
                )}
              </div>

              {result.description && (
                <p className="result-description">{result.description}</p>
              )}

              {result.metadata && (
                <div className="result-metadata">
                  {result.metadata.boothNumber && (
                    <span className="metadata-item">
                      Booth #{result.metadata.boothNumber}
                    </span>
                  )}
                  {result.metadata.capacity !== undefined && (
                    <span className="metadata-item">
                      Capacity: {result.metadata.capacity}
                    </span>
                  )}
                  {result.metadata.available !== undefined && (
                    <span className="metadata-item available">
                      {result.metadata.available} spaces available
                    </span>
                  )}
                  {result.metadata.amenities && (
                    <span className="metadata-item">
                      {result.metadata.amenities.join(', ')}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="result-actions">
              {result.distance !== undefined && (
                <span className="result-distance">
                  {formatDistance(result.distance)}
                </span>
              )}
              {showMap && result.location && (
                <button
                  className="view-on-map"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleResultClick(result);
                  }}
                  aria-label="View on map"
                >
                  📍
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResults;