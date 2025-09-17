import React from "react";
import './navbar.css'
import { Link } from "react-router-dom";
export default function Navbar() {
  return (
    <nav>
      <Link to="/">
        
        <div>
          <img
            src="https://www.github.com/images/modules/logos_page/GitHub-Mark.png"
            alt="Github Logo"
          />
          <h3>Github</h3>
        </div>
      </Link>
      <div>
        <Link to="/create">
          <p>Create a Repository</p>
        </Link>
        <Link to="/profile">
          <p> Profile</p>
        </Link>
      </div>
    </nav>
  );
}
