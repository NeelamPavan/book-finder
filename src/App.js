// src/App.js
import React, { useState } from "react";
import "./App.css";

function App() {
  // state variables for user inputs and book data
  const [title, setTitle] = useState(""); // book title input
  const [author, setAuthor] = useState(""); // author name input
  const [fromYear, setFromYear] = useState(""); // filter books from this year
  const [toYear, setToYear] = useState(""); // filter books up to this year
  const [language, setLanguage] = useState(""); // selected language filter
  const [books, setBooks] = useState([]); // array to store fetched books
  const [message, setMessage] = useState(""); // message for errors or info

  // function to search books using Open Library API
  const searchBooks = async () => {
    // if both title and author are empty, show message
    if (!title && !author) {
      setMessage("Please enter a book title or author.");
      setBooks([]);
      return;
    }

    // build API URL dynamically based on user inputs
    let url = "https://openlibrary.org/search.json?";
    if (title) url += `title=${encodeURIComponent(title)}&`;
    if (author) url += `author=${encodeURIComponent(author)}&`;
    if (language) url += `language=${encodeURIComponent(language)}&`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      let results = data.docs; // get the books array from response

      // filter by publication year if user provided fromYear or toYear
      if (fromYear || toYear) {
        results = results.filter((book) => {
          const year = book.first_publish_year || 0;
          if (fromYear && year < fromYear) return false;
          if (toYear && year > toYear) return false;
          return true;
        });
      }

      // handle case when no books are found
      if (results.length === 0) {
        setMessage("No books found. Try again.");
        setBooks([]);
        return;
      }

      setBooks(results); // update state with fetched books
      setMessage(""); // clear any previous message
    } catch (err) {
      console.error(err);
      setMessage("Something went wrong. Please try again later."); // handle fetch errors
    }
  };

  return (
    <div className="App">
      <h1>📚 Book Finder</h1>

      <div className="search-box">
        {/* inputs for title, author, year range, and language */}
        <input
          type="text"
          placeholder="Book title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Author..."
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />

        <input
          type="number"
          placeholder="From year"
          value={fromYear}
          onChange={(e) => setFromYear(e.target.value)}
        />

        <input
          type="number"
          placeholder="To year"
          value={toYear}
          onChange={(e) => setToYear(e.target.value)}
        />

        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="">All languages</option>
          <option value="eng">English</option>
          <option value="fre">French</option>
          <option value="ger">German</option>
          <option value="spa">Spanish</option>
          <option value="ita">Italian</option>
        </select>

        <button onClick={searchBooks}>Search</button>
      </div>

      {/* display message if there is any */}
      {message && <p className="message">{message}</p>}

      {/* display book results */}
      <div className="results">
        {books.map((book, i) => (
          <div key={i} className="book-card">
            <img
              src={
                book.cover_i
                  ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                  : "https://via.placeholder.com/150x200?text=No+Cover"
              }
              alt={book.title}
            />
            <h3>{book.title}</h3>
            <p>{book.author_name ? book.author_name.join(", ") : "Unknown"}</p>
            <p>Year: {book.first_publish_year || "N/A"}</p>
            <p>Lang: {book.language ? book.language.join(", ") : "N/A"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
