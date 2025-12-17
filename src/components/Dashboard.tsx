import React, { useState, useEffect, useCallback } from 'react';
import { fetchDashboardData, type DashboardData } from '../services/api.service';

interface Filters {
  newsCategory: string;
  movieType: string;
  musicGenre: string;
}

interface NewsTopic {
  name: string;
  count: number;
}

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData>({
    spotifyTracks: [],
    newsArticles: [],
    movies: [],
    lastUpdated: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hotTopics, setHotTopics] = useState<NewsTopic[]>([]);
  
  const [filters, setFilters] = useState<Filters>({
    newsCategory: 'technology',
    movieType: 'popular',
    musicGenre: 'all'
  });

  const detectHotTopics = useCallback((articles: any[]): NewsTopic[] => {
    if (!articles.length) return [];
    
    const keywords = [
      'AI', 'Artificial Intelligence', 'Machine Learning', 'ChatGPT', 'OpenAI',
      'Startup', 'Funding', 'Investment', 'VC', 'Venture Capital',
      'Cybersecurity', 'Hack', 'Data Breach', 'Security',
      'Apple', 'Google', 'Microsoft', 'Meta', 'Amazon', 'Tesla',
      'iPhone', 'Android', 'Smartphone', 'Mobile',
      'Web3', 'Blockchain', 'Crypto', 'NFT',
      'Electric Vehicle', 'EV', 'Tesla', 'Autonomous',
      'Sustainable', 'Green Tech', 'Climate Tech',
      'Quantum Computing', 'VR', 'AR', 'Metaverse'
    ];
    
    const topicMap: Record<string, number> = {};
    
    articles.forEach(article => {
      const text = `${article.title || ''} ${article.description || ''}`.toLowerCase();
      
      keywords.forEach(keyword => {
        const keywordLower = keyword.toLowerCase();
        if (text.includes(keywordLower)) {
          topicMap[keyword] = (topicMap[keyword] || 0) + 1;
        }
      });
    });
    
    return Object.entries(topicMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      
      const dashboardData = await fetchDashboardData({
        newsCategory: filters.newsCategory,
        movieType: filters.movieType,
        musicGenre: filters.musicGenre
      });
      
      const detectedTopics = detectHotTopics(dashboardData.newsArticles);
      setHotTopics(detectedTopics);
      
      setData({
        ...dashboardData,
        newsArticles: dashboardData.newsArticles.sort((a, b) => 
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        )
      });
      setError(null);
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Failed to load dashboard data. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [filters, detectHotTopics]);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => loadData(), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleFilterChange = async (type: keyof Filters, value: string) => {
    const newFilters = { ...filters, [type]: value };
    setFilters(newFilters);
    
    setLoading(true);
    try {
      const dashboardData = await fetchDashboardData({
        newsCategory: newFilters.newsCategory,
        movieType: newFilters.movieType,
        musicGenre: newFilters.musicGenre
      });
      
      const detectedTopics = detectHotTopics(dashboardData.newsArticles);
      setHotTopics(detectedTopics);
      
      setData(dashboardData);
    } catch (err) {
      console.error('Filter change error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = useCallback(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading Culture & Entertainment Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>⚠️ Error</h3>
        <p>{error}</p>
        <button onClick={handleRefresh} className="retry-btn">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🎭 Culture & Entertainment Mix</h1>
        <p className="subtitle">
          Real-time trends in music, news & movies
          <span className="last-updated">
            Last updated: {data.lastUpdated}
          </span>
        </p>
        
        <div className="dashboard-controls">
          <div className="controls-right">
            <button onClick={handleRefresh} className="refresh-btn">
              🔄 Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="three-column-grid">
        <div className="column">
          <div className="column-header">
            <h2>🎵 Top Music Tracks</h2>
            <div className="column-filter">
              <select 
                value={filters.musicGenre}
                onChange={(e) => handleFilterChange('musicGenre', e.target.value)}
                className="filter-select"
              >
                <option value="all">All Genres</option>
                <option value="pop">Pop</option>
                <option value="rock">Rock</option>
              </select>
            </div>
          </div>
          
          <div className="widget">
            <div className="widget-content">
              {data.spotifyTracks.length > 0 ? (
                data.spotifyTracks.map(track => (
                  <div key={track.id} className="track-item">
                    <div className="track-image">
                      <img src={track.image_url} alt={track.name} />
                    </div>
                    <div className="track-info">
                      <strong>{track.name}</strong>
                      <p className="artist">{track.artist}</p>
                      <div className="track-stats">
                        <div className="listeners">
                          <span className="listeners-icon">👂</span>
                          <span className="listeners-count">
                            {track.listeners.toLocaleString()} listeners
                          </span>
                        </div>
                        {track.genre && track.genre !== 'all' && (
                          <span className="genre-badge">{track.genre}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>No tracks found</p>
                </div>
              )}
            </div>
            <div className="widget-footer">
              📻 Source: <strong>Last.fm Charts</strong>
            </div>
          </div>
        </div>

        <div className="column">
          <div className="column-header">
            <h2>📰 Latest News</h2>
            <div className="column-filter">
              <select 
                value={filters.newsCategory}
                onChange={(e) => handleFilterChange('newsCategory', e.target.value)}
                className="filter-select"
              >
                <option value="technology">Technology</option>
                <option value="business">Business</option>
                <option value="entertainment">Entertainment</option>
                <option value="sports">Sports</option>
                <option value="science">Science</option>
                <option value="health">Health</option>
              </select>
            </div>
          </div>
          
          {hotTopics.length > 0 && (
            <div className="hot-topics-container">
              <div className="hot-topics-label">
                🔥 Hot Topics:
              </div>
              <div className="hot-topics-badges">
                {hotTopics.map((topic, index) => (
                  <div key={index} className="hot-topic-badge">
                    <span className="topic-name">{topic.name}</span>
                    <span className="topic-count">{topic.count} articles</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="widget">
            <div className="widget-content">
              {data.newsArticles.length > 0 ? (
                data.newsArticles.map(article => (
                  <div key={article.id} className="news-item">
                    <div className="news-header">
                      <h3>{article.title}</h3>
                      {article.image_url && (
                        <img src={article.image_url} alt={article.title} className="news-image" />
                      )}
                    </div>
                    <p className="news-description">
                      {article.description?.substring(0, 120)}...
                    </p>
                    <div className="news-footer">
                      <div className="news-meta">
                        <span className="news-source">{article.source}</span>
                        <span className="news-time">
                          {new Date(article.publishedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <a 
                        href={article.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="read-link"
                      >
                        Read →
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>No news found</p>
                </div>
              )}
            </div>
            <div className="widget-footer">
              📡 Powered by <strong>NewsAPI.org</strong>
            </div>
          </div>
        </div>

        <div className="column">
          <div className="column-header">
            <h2>🎬 Popular Movies</h2>
            <div className="column-filter">
              <select 
                value={filters.movieType}
                onChange={(e) => handleFilterChange('movieType', e.target.value)}
                className="filter-select"
              >
                <option value="popular">Popular</option>
                <option value="top_rated">Top Rated</option>
                <option value="now_playing">Now Playing</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
          </div>
          
          <div className="widget">
            <div className="widget-content">
              {data.movies.length > 0 ? (
                data.movies.map(movie => (
                  <div key={movie.id} className="movie-item">
                    <div className="movie-poster">
                      {movie.poster_path ? (
                        <img 
                          src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`} 
                          alt={movie.title}
                        />
                      ) : (
                        <div className="poster-placeholder">🎬</div>
                      )}
                    </div>
                    <div className="movie-info">
                      <h3>{movie.title}</h3>
                      <p className="movie-overview">
                        {movie.overview?.substring(0, 100)}...
                      </p>
                      <div className="movie-stats">
                        <div className="rating-container">
                          <span className="rating">⭐ {movie.vote_average.toFixed(1)}/10</span>
                          <span className="vote-count">
                            from {movie.vote_count.toLocaleString()} votes
                          </span>
                        </div>
                        <div className="movie-meta">
                          <span className="year">{movie.release_date?.split('-')[0] || 'N/A'}</span>
                          <span className="movie-type">{filters.movieType.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>No movies found</p>
                </div>
              )}
            </div>
            <div className="widget-footer">
              🎥 Powered by <strong>The Movie Database</strong>
            </div>
          </div>
        </div>
      </div>

      <footer className="dashboard-footer">
        <p>
          Built with <strong>React</strong> • <strong>TypeScript</strong> • <strong>REST APIs</strong> • 
          <a href="https://github.com/yourusername/culture-dashboard" target="_blank" rel="noopener noreferrer">
            View on GitHub
          </a>
        </p>
      </footer>
    </div>
  );
};

export default Dashboard;