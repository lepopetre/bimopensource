import React from 'react'

export function MenuContextuel({ x, y, visible, idCible, onClose, onDelete }) {
  if (!visible) return null;

  const styleMenu = {
    position: 'absolute',
    top: y,
    left: x,
    backgroundColor: 'white',
    padding: '10px',
    borderRadius: '5px',
    boxShadow: '0px 4px 12px rgba(0,0,0,0.5)',
    zIndex: 1000,
    minWidth: '150px',
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  };

  return (
    <div style={styleMenu}>
      <div style={{fontSize: '12px', color: '#888', marginBottom: '5px'}}>
        Action sur ID: {idCible}
      </div>
      
      <button 
        onClick={onDelete}
        style={{
            background: '#ff4d4d', color: 'white', border: 'none', 
            padding: '8px', borderRadius: '3px', cursor: 'pointer'
        }}
      >
        🗑️ Supprimer
      </button>

      <button onClick={onClose} style={{cursor: 'pointer', background:'none', border:'none'}}>
        Annuler
      </button>
    </div>
  );
}
