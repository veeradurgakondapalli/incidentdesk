import { NavLink, Route, Routes } from "react-router-dom";
import IncidentList from "./pages/IncidentList";

function App() {
  return (
    <div className="app">
      <header className="topbar">
        <h1>IncidentDesk</h1>
        <nav>
          <NavLink to="/" end>
            Incidents
          </NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<IncidentList />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;