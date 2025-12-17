import axios from 'axios';

const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY;
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const LASTFM_API_KEY = import.meta.env.VITE_LASTFM_API_KEY;

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  image_url?: string;
}

export interface Movie {
  id: number;
  title: string;
  overview: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  poster_path: string;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artist: string;
  album: string;
  listeners: number;
  preview_url: string;
  image_url: string;
  genre?: string;
}

export interface DashboardData {
  spotifyTracks: SpotifyTrack[];
  newsArticles: NewsArticle[];
  movies: Movie[];
  lastUpdated: string;
}

const fetchSpotifyData = async (musicGenre?: string): Promise<SpotifyTrack[]> => {
  try {
    const genre = musicGenre === 'pop' ? 'pop' : 
                  musicGenre === 'rock' ? 'rock' : 
                  'all';
    
    let url: string;
    
    if (genre === 'all') {
      url = `https://ws.audioscrobbler.com/2.0/?method=chart.gettoptracks&api_key=${LASTFM_API_KEY}&format=json&limit=5`;
    } else {
      url = `https://ws.audioscrobbler.com/2.0/?method=tag.gettoptracks&tag=${genre}&api_key=${LASTFM_API_KEY}&format=json&limit=5`;
    }
    
    const response = await axios.get(url);
    
    if (response.data.tracks && response.data.tracks.track && Array.isArray(response.data.tracks.track)) {
      const tracks = response.data.tracks.track
        .map((track: any, index: number) => {
          let listeners = 0;
          if (track.listeners) {
            const listenersStr = String(track.listeners).replace(/,/g, '');
            listeners = parseInt(listenersStr) || 0;
          }
          
          if (listeners === 0) {
            switch (genre) {
              case 'pop': listeners = 1000000 + Math.floor(Math.random() * 500000); break;
              case 'rock': listeners = 800000 + Math.floor(Math.random() * 400000); break;
              default: listeners = 2000000 + Math.floor(Math.random() * 1000000); break;
            }
          }
          
          return {
            id: `lastfm-${genre}-${track.name}-${track.artist?.name || 'unknown'}`.replace(/\s+/g, '-'),
            name: track.name || `Track ${index + 1}`,
            artist: track.artist?.name || 'Unknown Artist',
            album: track.name || 'Unknown Album',
            listeners: listeners,
            preview_url: '',
            image_url: (track.image && track.image[2] && track.image[2]['#text']) || 
                      `https://picsum.photos/seed/${genre}-${index}/200/200`,
            genre: genre
          };
        })
        .sort((a: SpotifyTrack, b: SpotifyTrack) => b.listeners - a.listeners);
      
      if (tracks.length >= 3) {
        return tracks;
      }
    }
    
    return getStableGenreTracks(genre);
    
  } catch (error) {
    console.error('LastFM failed:', error);
    return getStableGenreTracks(musicGenre || 'all');
  }
};

const getStableGenreTracks = (genre: string): SpotifyTrack[] => {
  const genreTracks: Record<string, SpotifyTrack[]> = {
    'pop': [
      { id: 'pop-1', name: 'Flowers', artist: 'Miley Cyrus', album: 'Endless Summer Vacation', listeners: 25000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02d7d3c5c6b23c2a9c9c4c6b2d', genre: 'pop' },
      { id: 'pop-2', name: 'Anti-Hero', artist: 'Taylor Swift', album: 'Midnights', listeners: 22000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02a3b3b3b3b3b3b3b3b3b3b3', genre: 'pop' },
      { id: 'pop-3', name: 'As It Was', artist: 'Harry Styles', album: 'Harry\'s House', listeners: 21000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02b4b4b4b4b4b4b4b4b4b4b4', genre: 'pop' },
      { id: 'pop-4', name: 'Bad Habit', artist: 'Steve Lacy', album: 'Gemini Rights', listeners: 18000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02c5c5c5c5c5c5c5c5c5c5c5', genre: 'pop' },
      { id: 'pop-5', name: 'Vampire', artist: 'Olivia Rodrigo', album: 'GUTS', listeners: 19000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02d6d6d6d6d6d6d6d6d6d6d6', genre: 'pop' },
    ],
    'rock': [
      { id: 'rock-1', name: 'Do I Wanna Know?', artist: 'Arctic Monkeys', album: 'AM', listeners: 15000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02e1e1e1e1e1e1e1e1e1e1e1', genre: 'rock' },
      { id: 'rock-2', name: 'Seven Nation Army', artist: 'The White Stripes', album: 'Elephant', listeners: 14000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02f2f2f2f2f2f2f2f2f2f2f2', genre: 'rock' },
      { id: 'rock-3', name: 'Stairway to Heaven', artist: 'Led Zeppelin', album: 'Led Zeppelin IV', listeners: 13000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02f3f3f3f3f3f3f3f3f3f3f3', genre: 'rock' },
      { id: 'rock-4', name: 'Bohemian Rhapsody', artist: 'Queen', album: 'A Night at the Opera', listeners: 16000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02f4f4f4f4f4f4f4f4f4f4f4', genre: 'rock' },
      { id: 'rock-5', name: 'Smells Like Teen Spirit', artist: 'Nirvana', album: 'Nevermind', listeners: 17000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02f5f5f5f5f5f5f5f5f5f5f5', genre: 'rock' },
    ],
    'all': [
      { id: 'all-1', name: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', listeners: 35000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02a048415db06a5b6fa7ec4e1a', genre: 'all' },
      { id: 'all-2', name: 'Shape of You', artist: 'Ed Sheeran', album: '÷ (Divide)', listeners: 32000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e0295f754318336a07e85ec59bc', genre: 'all' },
      { id: 'all-3', name: 'Dance Monkey', artist: 'Tones and I', album: 'The Kids Are Coming', listeners: 28000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02d9194aa18fa4c9362b47464f', genre: 'all' },
      { id: 'all-4', name: 'Someone You Loved', artist: 'Lewis Capaldi', album: 'Divinely Uninspired To A Hellish Extent', listeners: 26000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e0266c139d4c4f061ac5a2d8946', genre: 'all' },
      { id: 'all-5', name: 'Stay', artist: 'The Kid LAROI, Justin Bieber', album: 'F*CK LOVE 3: OVER YOU', listeners: 24000000, preview_url: '', image_url: 'https://i.scdn.co/image/ab67616d00001e02d8cc9d2d66b9a8db1c7b9a6c', genre: 'all' },
    ]
  };

  return genreTracks[genre] || genreTracks.all;
};

export const fetchDashboardData = async (options?: {
  newsCategory?: string;
  movieType?: string;
  musicGenre?: string;
}): Promise<DashboardData> => {
  
  const newsCategory = options?.newsCategory || 'technology';
  const movieType = options?.movieType || 'popular';
  const musicGenre = options?.musicGenre || 'all';
  
  const [newsPromise, moviesPromise, musicPromise] = await Promise.allSettled([
    (async () => {
      try {
        const response = await axios.get(
          `https://newsapi.org/v2/top-headlines?apiKey=${NEWS_API_KEY}&country=us&category=${newsCategory}&pageSize=5`
        );
        
        if (response.data.articles) {
          return response.data.articles.slice(0, 5).map((article: any, index: number) => ({
            id: `news-${newsCategory}-${index + 1}`,
            title: article.title || 'No title',
            description: article.description || 'No description',
            url: article.url || '#',
            source: article.source?.name || 'Unknown',
            publishedAt: article.publishedAt || new Date().toISOString(),
            image_url: article.urlToImage || undefined,
          }));
        }
        return [];
      } catch (error) {
        console.warn(`NewsAPI (${newsCategory}) failed:`, error);
        return [];
      }
    })(),
    
    (async () => {
      try {
        let endpoint = '/movie/popular';
        if (movieType === 'top_rated') endpoint = '/movie/top_rated';
        if (movieType === 'now_playing') endpoint = '/movie/now_playing';
        if (movieType === 'upcoming') endpoint = '/movie/upcoming';
        
        const response = await axios.get(
          `https://api.themoviedb.org/3${endpoint}?api_key=${TMDB_API_KEY}&language=en-US&page=1`
        );
        
        if (response.data.results) {
          return response.data.results.slice(0, 5).map((movie: any) => ({
            id: movie.id,
            title: movie.title,
            overview: movie.overview,
            release_date: movie.release_date,
            vote_average: movie.vote_average,
            vote_count: movie.vote_count,
            poster_path: movie.poster_path,
          }));
        }
        return [];
      } catch (error) {
        console.warn(`TMDB (${movieType}) failed:`, error);
        return [];
      }
    })(),
    
    fetchSpotifyData(musicGenre)
  ]);

  const newsArticles = newsPromise.status === 'fulfilled' ? newsPromise.value : [];
  const movies = moviesPromise.status === 'fulfilled' ? moviesPromise.value : [];
  const spotifyTracks = musicPromise.status === 'fulfilled' ? musicPromise.value : getStableGenreTracks(musicGenre);

  return {
    spotifyTracks,
    newsArticles,
    movies,
    lastUpdated: new Date().toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
};