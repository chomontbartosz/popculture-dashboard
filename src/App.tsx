import Dashboard from './components/Dashboard';
import DarkModeToggle from './components/DarkModeToggle';
import './App.css';

function App() {
  return (
    <div className="App">
      <DarkModeToggle />
      <Dashboard />
    </div>
  );
}

export default App;