import React, { useState, useEffect, useCallback, useRef } from 'react';
import './SearchBar.css';

interface SearchBarProps {
  onSearch: (query: string, options?: any) => void;
  onSuggestionSelect?: (suggestion: string) => void;
  placeholder?: string;
  showFilters?: boolean;
  showLocationSearch?: boolean;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onSuggestionSelect,
  placeholder = 'Search vendors, locations, campsites...',
  showFilters = false,
  showLocationSearch = false,
  className = ''
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [filters, setFilters] = useState({
    types: [] as string[],
    categories: [] as string[],
    nearMe: false
  });
  const [isLoading, setIsLoading] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Fetch suggestions
  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/search/suggestions?q=${encodeURIComponent(searchQuery)}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced suggestion fetching
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (query.length >= 2) {
      debounceTimer.current = setTimeout(() => {
        fetchSuggestions(query);
      }, 300);
    } else {
      setSuggestions([]);
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query, fetchSuggestions]);

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    setShowSuggestions(false);

    const searchOptions: any = {
      ...filters
    };

    if (showLocationSearch && filters.nearMe) {
      // Get user's current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            searchOptions.location = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              radius: 1000 // 1km radius
            };
            onSearch(query, searchOptions);
          },
          (error) => {
            console.error('Error getting location:', error);
            onSearch(query, searchOptions);
          }
        );
      } else {
        onSearch(query, searchOptions);
      }
    } else {
      onSearch(query, searchOptions);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
    }
    onSearch(suggestion, filters);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        } else {
          handleSearch();
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        break;
    }
  };

  const toggleFilter = (filterType: 'types' | 'categories', value: string) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: prev[filterType].includes(value)
        ? prev[filterType].filter((item) => item !== value)
        : [...prev[filterType], value]
    }));
  };

  return (
    <div className={`search-bar ${className}`} ref={searchRef}>
      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-wrapper">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
              setSelectedIndex(-1);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="search-input"
            aria-label="Search"
            aria-autocomplete="list"
            aria-controls="search-suggestions"
          />
          {isLoading && (
            <span className="search-loading">
              <span className="spinner"></span>
            </span>
          )}
          <button type="submit" className="search-button" aria-label="Search">
            🔍
          </button>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <ul
            id="search-suggestions"
            className="search-suggestions"
            role="listbox"
          >
            {suggestions.map((suggestion, index) => (
              <li
                key={index}
                className={`suggestion-item ${
                  index === selectedIndex ? 'selected' : ''
                }`}
                onClick={() => handleSuggestionClick(suggestion)}
                onMouseEnter={() => setSelectedIndex(index)}
                role="option"
                aria-selected={index === selectedIndex}
              >
                {suggestion}
              </li>
            ))}
          </ul>
        )}
      </form>

      {showFilters && (
        <div className="search-filters">
          <div className="filter-group">
            <span className="filter-label">Type:</span>
            <div className="filter-options">
              {['booth', 'poi', 'campsite', 'parking'].map((type) => (
                <button
                  key={type}
                  className={`filter-chip ${
                    filters.types.includes(type) ? 'active' : ''
                  }`}
                  onClick={() => toggleFilter('types', type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-label">Category:</span>
            <div className="filter-options">
              {['food', 'crafts', 'stage', 'restroom', 'medical'].map(
                (category) => (
                  <button
                    key={category}
                    className={`filter-chip ${
                      filters.categories.includes(category) ? 'active' : ''
                    }`}
                    onClick={() => toggleFilter('categories', category)}
                  >
                    {category}
                  </button>
                )
              )}
            </div>
          </div>

          {showLocationSearch && (
            <div className="filter-group">
              <label className="location-filter">
                <input
                  type="checkbox"
                  checked={filters.nearMe}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      nearMe: e.target.checked
                    }))
                  }
                />
                <span>Near me</span>
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;