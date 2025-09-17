import React, { useState, useEffect } from "react";
import './dashboard.css'
import Navbar from '../Navbar.jsx'

export default function Dashboard() {
  const [repositories, setRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestedRepositories, setSuggestedRepositories] = useState([]);
  const [searchResult, setSearchResult] = useState([]);


  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const fetchRepositories = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/repo/user/${userId}`
        );
         if (!response.ok) { // Check if response is not OK (e.g., 404, 500)
          console.error("Failed to fetch repositories, status:", response.status);
          setRepositories([]); // Set to empty array on error
          return;
        }
        
        const data = await response.json(); // Await this!
        console.log('user data is : ',data);
        console.log("userid", userId);
        console.log("repositories", data.repositories); // This is what you want
        setRepositories(data.repositories); // Save to state
      } catch (error) {
        console.error("Failed to fetch repositories", error);
      }
    };

    const fetchSuggestedRepositories = async () => {
      try {
        const response = await fetch(`http://localhost:5000/repo/all`);
        const data = await response.json(); // Await this
        console.log("suggested repositories", data); // This is what you want
        setSuggestedRepositories(data); // Save to state
        console.log(" set sugg", suggestedRepositories);
      } catch (error) {
        console.error("Failed to fetch repositories", error);
      }
    };

    fetchRepositories();
    fetchSuggestedRepositories();
  }, []);

  useEffect(() => {
    if (searchQuery == "") {
      setSearchResult(repositories);
    } else {
      const filteredRepo = repositories.filter((repo) =>
        repo.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResult(filteredRepo)
    }   
  }, [searchQuery, repositories]);


  useEffect(() => {
    console.log("current user  ", repositories);
    console.log("Suggested repositores", suggestedRepositories);
  }, [repositories, suggestedRepositories]);


 return (
  <>
    <Navbar></Navbar>
    <section id="dashboard">
      <aside>
        <h3>Suggested Repositories</h3>
        {Array.isArray(suggestedRepositories) &&
        suggestedRepositories.length === 0 ? (
          <p className="no-data-message">No Suggested Repositories Found</p>
        ) : (
          Array.isArray(suggestedRepositories) &&
          suggestedRepositories.map((repo) => (
            <div key={repo._id} className="repo-card">
              <h4>{repo.name || "Unnamed Repository"}</h4>
              <h4 className="repo-owner">
                owned by : <i>{repo.owner?.username || "Unknown"}</i>
              </h4>
              <p>{repo.description || "No description available."}</p>
            </div>
          ))
        )}
      </aside>

      <main>
        <h3>Your Repositories</h3>
          <div id="search">
            <input type="text" value={searchQuery}  placeholder="Find your repo" onChange={(e)=>{
             setSearchQuery(e.target.value); 
            }}/> 
          </div>
        {Array.isArray(repositories) && repositories.length === 0 ? (
          <p className="no-data-message">
            No repositories found for the current user
          </p>
        ) : (
          Array.isArray(searchResult) &&
          searchResult.map((repo) => (
            <div key={repo._id} className="repo-card">
              <h4>{repo.name || "Unnamed Repository"}</h4>
              <h4 className="repo-owner">
                owned by : <i>{repo.owner?.username || "Unknown"}</i>
              </h4>
              <p>{repo.description || "No description available."}</p>
            </div>
          ))
        )}
      </main>

      <aside>
        <h3>Upcoming Events</h3>
        <ul>
         
          <li>
            <p>Code Conference - 10 Jun</p>
          </li>
          <li>
            <p>Web Dev Summit - 20 Jun</p>
          </li>
          <li>
            <p>AI Powered Apps Webinar - 25 Jun</p>
          </li>
          {/* Example of how to handle an empty dynamic list
          {events.length === 0 ? (
            <p className="no-data-message">No upcoming events.</p>
          ) : (
            events.map(event => <li key={event.id}><p>{event.name}</p></li>)
          )}
          */}
        </ul>
      </aside>
    </section>
    </>
  );
}

