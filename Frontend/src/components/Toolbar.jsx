// Fichier : src/components/Toolbar.jsx
import { useEffect, useState } from 'react';

export default function Toolbar({ onSelectTool }) {
  const [tools, setTools] = useState([]);
  const [activeToolId, setActiveToolId] = useState(null);
  const [error, setError] = useState(null);

  // 1. Au chargement, on va chercher le catalogue sur le Backend
  useEffect(() => {
    fetch('http://127.0.0.1:8000/tools/')
      .then((res) => {
        if (!res.ok) throw new Error("Erreur réseau");
        return res.json();
      })
      .then((data) => {
        console.log("Outils chargés :", data); // Pour débugger
        setTools(data);
      })
      .catch((err) => {
        console.error("Impossible de charger les outils", err);
        setError("Erreur Backend");
      });
  }, []);

  // Fonction quand on clique sur un bouton
  const handleClick = (tool) => {
    setActiveToolId(tool.id);
    // On renvoie l'info au composant parent (App.jsx)
    onSelectTool(tool);
  };

  if (error) return <div style={{ color: 'red' }}>⚠️ {error}</div>;

  return (
    <div style={styles.container}>
      <h3>Outils</h3>
      <div style={styles.grid}>
        {/* 2. On génère les boutons DYNAMIQUEMENT */}
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => handleClick(tool)}
            style={{
              ...styles.button,
              backgroundColor: activeToolId === tool.id ? '#4CAF50' : '#f0f0f0',
              color: activeToolId === tool.id ? 'white' : 'black',
            }}
          >
            {/* Ici on pourrait mettre une icône selon tool.icon */}
            <span style={styles.icon}>{tool.icon === 'square' ? '⬛' : 'I'}</span>
            {tool.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Un peu de CSS simple directement dans le fichier (ou via un fichier .css)
const styles = {
  container: {
    width: '200px',
    padding: '10px',
    borderRight: '2px solid #ddd',
    height: '100vh',
    background: '#fff',
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  button: {
    padding: '10px',
    border: '1px solid #ccc',
    cursor: 'pointer',
    borderRadius: '5px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: 'bold',
  },
  icon: {
    fontSize: '1.2em',
  }
};