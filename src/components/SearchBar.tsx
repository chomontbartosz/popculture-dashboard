import React, { useState, useCallback, useEffect } from 'react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  searchQuery: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, searchQuery }) => {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('searchHistory');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (localQuery.trim()) {
      onSearch(localQuery);
      
      // Dodaj do historii
      const newHistory = [localQuery, ...searchHistory.filter(h => h !== localQuery)].slice(0, 5);
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    }
  }, [localQuery, onSearch, searchHistory]);

  const handleClear = useCallback(() => {
    setLocalQuery('');
    onSearch('');
  }, [onSearch]);

  const handleHistoryClick = useCallback((query: string) => {
    setLocalQuery(query);
    onSearch(query);
  }, [onSearch]);

  const clearHistory = useCallback(() => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  }, []);

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-group">
          <input
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Search across music, news & movies..."
            className="search-input"
            aria-label="Search"
          />
          <div className="search-buttons">
            {localQuery && (
              <button 
                type="button" 
                onClick={handleClear}
                className="clear-btn"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
            <button type="submit" className="search-btn" aria-label="Search">
              🔍
            </button>
          </div>
        </div>
        
        {searchHistory.length > 0 && (
          <div className="search-history">
            <div className="history-header">
              <span>Recent searches:</span>
              <button 
                type="button" 
                onClick={clearHistory}
                className="clear-history-btn"
              >
                Clear
              </button>
            </div>
            <div className="history-items">
              {searchHistory.map((query, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleHistoryClick(query)}
                  className="history-item"
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default SearchBar;