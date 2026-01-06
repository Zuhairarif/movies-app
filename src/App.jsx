import React, { use, useEffect, useState } from 'react'
import Search from './components/Search.jsx'  
import Spinner from './components/Spinner.jsx'
import MovieCard from './components/MovieCard.jsx';
import {useDebounce} from 'react-use';
import { updateSearchCount } from './appwrite.js';
import { getTrendingMovies } from './appwrite.js';


const API_BASE_URL = 'https://api.themoviedb.org/3'; //You “get this URL from the TMDB documentation,” not the database itself. TMDB docs tell you which endpoints exist.


const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_API_KEY}`// You send the token to TMDB like this, TMDB reads the token from your header to authenticate your request. 

  },
};




const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [trendingMovies, setTrendingMovies] = useState([]); 


  // Debounce the search term to limit API calls
  // Debouncing means that you wait for a certain period of inactivity (500 milliseconds in this case) before considering the input "final" and triggering the search. This helps to reduce the number of API calls made while the user is still typing.
  useDebounce(
    () => {
      setDebouncedSearchTerm(searchTerm);
    },
    500,
    [searchTerm]
  );  

   


  const fetchMovies = async (query = '') => {

    setIsLoading(true);
    setErrorMessage('');

    try {
      const endpoint = query
      ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
      :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
      const response = await fetch(endpoint, API_OPTIONS);

      if (!response.ok) {
        throw new Error('Failed to fetch movies');
      }

      const data = await response.json(); //await response.json() → this gives you a JSON object in data.

      if (data.Response === 'False') {
         setErrorMessage('No movies found');
        setMovieList([]);
       
        return;
      }

      setMovieList(data.results);  // data.results is the array of movies, which you store in movieList
     
      if (query && data.results.length > 0) { 
        await updateSearchCount(query, data.results[0]);
      }

    } catch (error) {
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage('Failed to fetch movies. Please try again later.');

    } finally {
      setIsLoading(false);
    }

  }
  
 const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies(); 
      setTrendingMovies(movies);
    }
    catch (error) {
      console.log('Error loading trending movies:', error);
    }
  }



useEffect(() => {
  fetchMovies(debouncedSearchTerm);

  // side effects here
}, [debouncedSearchTerm]);

useEffect(() => {
  loadTrendingMovies();
}, []); 


  return (
    <main>
    <div className='pattern'>
    <div className='wrapper'>
    <header>
       <img src="./hero.png" alt="Hero Banner" />
      <h1>Find <span className='text-gradient'>Movies</span> You Will Enjoy Without The Hassle</h1>
    <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
    </header>
    
    {trendingMovies.length > 0 && ( 
      <section className='trending'>
          <h2>Trending Movies</h2>
            <ul>  
              {trendingMovies.map((movie, index) => (
                <li key={movie.$id}>
                  <p>{index + 1}</p>
                  <img    
                    src={movie.poster_url}
                    alt={movie.title}
                    
                  />
                  
                </li>
              ))}  
            </ul>
      </section>
    )} 

    <div className='movies-container'>

    <section className='all-movies'>   
      <h2>All movies</h2>
      {isLoading ? (
        <Spinner />
      ) : errorMessage ? (
        <p className='text-red-500'>{errorMessage}</p>
      ) : (
        <ul>

          {movieList.map((movie) => (
          <MovieCard key = {movie.id} movie={movie}/>   

          ))}
        </ul>
      )}  
    </section>
    
    
    </div>
    </div>
    </div>
    </main>
  )
}

export default App