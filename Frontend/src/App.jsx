import { useState, useRef, useEffect, useMemo } from 'react';
import './App.css';

// IMPORTS LOGIQUE & OUTILS
import * as Outils from './outils_valides/@index';
import { useArcManager } from './hooks/useArcManager';
import RenduFantome from './components/RenduFantome';

function App() {
  // --- ÉTATS ---
  const [mode, setMode] = useState('2d'); 
  const [activeTool, setActiveTool] = useState('wall'); 
  const [walls, setWalls] = useState([]); 
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);
  
  // États Dessin
  const [drawing, setDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [chainStart, setChainStart] = useState(null); // Mémorise le 1er point du polygone

  // États Intelligence
  const [snapIndicator, setSnapIndicator] = useState(null);
  const [guides, setGuides] = useState([]);
  const [isOrtho, setIsOrtho] = useState(true);
  const [dragSelection, setDragSelection] = useState(null);
  const [joinState, setJoinState] = useState(null);
  const [editingWallId, setEditingWallId] = useState(null);
  const [hoveredWallId, setHoveredWallId] = useState(null);
  const [inputValue, setInputValue] = useState("");

  // --- LOGIQUE ARC ---
  const arcManager = useArcManager(); 

  const canvasRef = useRef(null);
  const inputRef = useRef(null);

  // --- RENDU OPTIMISÉ ---
  const cheminsVisuels = useMemo(() => {
    if (mode === '2d' && Outils.genererCheminsFusionnes) {
        // On ne fusionne que les murs, pas les points centraux
        return Outils.genererCheminsFusionnes(walls.filter(w => w.type === 'wall' || !w.type));
    }
    return [];
  }, [walls, mode]);

  const screenToWorld = (cx, cy) => {
    if (!canvasRef.current) return {x:0, y:0};
    const r = canvasRef.current.getBoundingClientRect();
    return { 
      x: (cx - r.left - view.x) / view.zoom, 
      y: (cy - r.top - view.y) / view.zoom 
    };
  };

  // --- LISTENERS CLAVIER ---
  useEffect(() => {
    if (mode === '3d') return; 
    const handleKeyDown = (e) => {
      if ((drawing || dragSelection || editingWallId) && /[0-9.<,]/.test(e.key) && document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && hoveredWallId && !editingWallId) {
        setWalls(prev => prev.filter(w => w.id !== hoveredWallId)); 
        setHoveredWallId(null);
      }
      if (e.key === 'Escape') {
        setDrawing(false); setDragSelection(null); setEditingWallId(null); setInputValue("");
        setSnapIndicator(null); setGuides([]); setJoinState(null); setChainStart(null);
        arcManager.reset(); 
      }
      if (e.key === ' ' || e.code === 'Space') {
        if (document.activeElement === inputRef.current) return;
        e.preventDefault();
        const elementsAccrochables = walls.filter(w => !w.type || w.type === 'wall' || w.type === 'center');
        const sel = Outils.detecterNoeuds(snapIndicator, elementsAccrochables);
        setDragSelection(sel || null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hoveredWallId, walls, snapIndicator, drawing, dragSelection, editingWallId, mode, arcManager]);

  // --- GESTION SOURIS ---
  const handleMouseMove = (e) => {
    if (mode === '3d') return; 
    if (isPanning) { 
      setView(p => ({ ...p, x: p.x + e.movementX, y: p.y + e.movementY })); return; 
    }

    const worldPos = screenToWorld(e.clientX, e.clientY);
    let result = { finalPos: worldPos, snappedPoint: null, guides: [] };
    
    if (Outils.calculerPositionIntelligente) {
        const aimantationActive = activeTool === 'wall' || (activeTool === 'arc' && arcManager.step < 2);
        if (aimantationActive) {
            const elementsAccrochables = walls.filter(w => !w.type || w.type === 'wall' || w.type === 'center');
            result = Outils.calculerPositionIntelligente(
                worldPos, elementsAccrochables, startPoint, drawing, dragSelection, isOrtho, view.zoom
            );
        }
    }
    
    let finalPos = result.finalPos;

    if (drawing && chainStart && activeTool === 'wall') {
        const distToStart = Math.hypot(worldPos.x - chainStart.x, worldPos.y - chainStart.y);
        const snapRadius = 20 / view.zoom; 
        const alignTolerance = 15 / view.zoom; 

        if (distToStart < snapRadius) {
            finalPos = { x: chainStart.x, y: chainStart.y };
            result.snappedPoint = { x: chainStart.x, y: chainStart.y };
        } else {
            const isHorizontal = Math.abs(worldPos.x - startPoint.x) > Math.abs(worldPos.y - startPoint.y);
            if (Math.abs(worldPos.x - chainStart.x) < alignTolerance) {
                finalPos.x = chainStart.x;
                if (isHorizontal || isOrtho) finalPos.y = startPoint.y; 
                result.guides.push({ x1: chainStart.x, y1: chainStart.y, x2: chainStart.x, y2: finalPos.y });
            }
            else if (Math.abs(worldPos.y - chainStart.y) < alignTolerance) {
                finalPos.y = chainStart.y;
                if (!isHorizontal || isOrtho) finalPos.x = startPoint.x;
                result.guides.push({ x1: chainStart.x, y1: chainStart.y, x2: finalPos.x, y2: chainStart.y });
            }
        }
    }

    if (activeTool === 'arc') arcManager.updateSweepLogic(finalPos);
    if (activeTool === 'wall' && drawing && !result.snappedPoint && !isOrtho && !e.shiftKey && Outils.calculerSnapAngulaire) {
        finalPos = Outils.calculerSnapAngulaire(startPoint, finalPos, 15).pos;
    }

    setCursor(finalPos);
    setSnapIndicator(result.snappedPoint);
    setGuides(result.guides); 

    if (dragSelection) {
      setWalls(prev => prev.map(w => {
        if (w.type === 'arc_segment') return w; 
        if (w.type === 'center') {
             const isSelected = dragSelection.some(s => s.id === w.id);
             return isSelected ? { ...w, x: finalPos.x, y: finalPos.y } : w;
        }
        const s = dragSelection.find(sel => sel.id === w.id);
        return s ? { ...w, [s.end === 'start' ? 'x1' : 'x2']: finalPos.x, [s.end === 'start' ? 'y1' : 'y2']: finalPos.y } : w;
      }));
    }
  };

  const handleInputSubmit = (e) => {
    if (e.key === 'Enter') {
      let p = null;
      if (activeTool === 'wall' && Outils.traiterSaisiePolaire) {
          p = Outils.traiterSaisiePolaire(inputValue, startPoint, cursor);
      }
      if (p && drawing) {
          setWalls([...walls, { id: Date.now(), type:'wall', x1: startPoint.x, y1: startPoint.y, x2: p.x, y2: p.y, thickness: 20 }]);
          setStartPoint(p); 
      }
      setInputValue("");
    }
  };

  return (
    <div className="bim-container">
      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>🏗️ BIM Factory</h2>
        <div className="panel">
          <div style={{display:'flex', gap:'5px', marginBottom:'15px'}}>
             <button onClick={() => setMode('2d')} style={{flex:1, padding:'10px', background: mode==='2d'?'#2c3e50':'#ecf0f1', color: mode==='2d'?'white':'#333', borderRadius:'4px', fontWeight:'bold'}}>✏️ 2D</button>
             <button onClick={() => setMode('3d')} style={{flex:1, padding:'10px', background: mode==='3d'?'#8e44ad':'#ecf0f1', color: mode==='3d'?'white':'#333', borderRadius:'4px', fontWeight:'bold'}}>🧊 3D</button>
          </div>

          <div style={{marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '15px'}}>
            <button onClick={() => Outils.chargerProjet && Outils.chargerProjet(setWalls)} className="btn-action" style={{backgroundColor: '#3498db'}}>📂 Ouvrir</button>
            <button onClick={() => Outils.telechargerProjet && Outils.telechargerProjet(walls)} className="btn-action" style={{backgroundColor: '#27ae60'}}>💾 Sauvegarder</button>
          </div>

          {mode === '2d' && (
            <>
                <div style={{display:'flex', gap:'5px', marginBottom:'10px'}}>
                    <button onClick={() => { setActiveTool('wall'); setDrawing(false); arcManager.reset(); }} style={{flex:1, padding:'8px', background: activeTool==='wall' && !joinState ?'#2c3e50':'#bdc3c7', color:'white', borderRadius:'4px', fontWeight:'bold'}}>🧱 Mur</button>
                    <button onClick={() => { setActiveTool('arc'); setDrawing(false); arcManager.reset(); }} style={{flex:1, padding:'8px', background: activeTool==='arc'?'#2c3e50':'#bdc3c7', color:'white', borderRadius:'4px', fontWeight:'bold'}}>↪️ Arc</button>
                </div>
                
                {activeTool === 'arc' && (
                   <div style={{fontSize:'12px', background:'#f1c40f', padding:'5px', marginBottom:'10px', borderRadius:'4px', color:'#333'}}>
                       {arcManager.step === 0 && "1. Cliquez le CENTRE"}
                       {arcManager.step === 1 && "2. Cliquez le DÉBUT (Rayon)"}
                       {arcManager.step === 2 && "3. Tournez pour l'angle"}
                   </div>
                )}

                <div style={{marginBottom:'10px', background:'#ecf0f1', padding:'10px', borderRadius:'4px'}}>
                    <label style={{display:'flex', gap:'5px', marginBottom:'5px'}}><input type="checkbox" checked={isOrtho} onChange={e => setIsOrtho(e.target.checked)} /> 📐 Ortho</label>
                    <label style={{display:'flex', gap:'5px'}}><input type="checkbox" checked={showDimensions} onChange={e => setShowDimensions(e.target.checked)} /> 📏 Mesures</label>
                </div>
                
                <button onClick={() => { setDrawing(false); setActiveTool('wall'); setJoinState({ step: 1, firstId: null }); }} className="btn-tool" style={{background: joinState ? '#e67e22' : '#95a5a6'}}>{joinState ? "Sélectionnez..." : "🔗 Raccord"}</button>
                <button onClick={() => {if(window.confirm('Tout effacer ?')) setWalls([])}} className="danger-btn" style={{marginTop:'5px'}}>🧹 Nouveau plan</button>
            </>
          )}
        </div>
      </div>

      {/* CANVAS */}
      <div className="canvas-area" ref={canvasRef} 
           style={{background: mode==='3d'?'#2c3e50':'#ecf0f1', cursor: mode==='2d' ? 'crosshair' : 'default'}}
           onMouseMove={handleMouseMove} 
           onMouseDown={(e) => mode==='2d' && (e.button === 1 || e.ctrlKey) && setIsPanning(true)}
           onMouseUp={() => setIsPanning(false)}
           onWheel={(e) => { if(mode==='3d') return; setView(p => ({ ...p, zoom: Math.min(Math.max(view.zoom * (e.deltaY > 0 ? 0.9 : 1.1), 0.05), 20) })); }}
           onClick={(e) => {
             // 1. Sécurités anti-clic-mort
             if (mode === '3d' || isPanning) return;
             
             // 2. Si on était coincé en mode "Sélection/Édition", on libère la souris !
             if (editingWallId || dragSelection || joinState) {
                 setEditingWallId(null);
                 setDragSelection(null);
                 setJoinState(null);
                 return; // On arrête là, le prochain clic dessinera vraiment
             }
             
             // 3. Outil Arc
             if (activeTool === 'arc') {
                 arcManager.handleClick(cursor, setWalls, walls);
                 return;
             }
             
             // 4. Outil Mur
             if (activeTool === 'wall') {
                 if (!drawing) { 
                     setStartPoint(cursor); 
                     setChainStart(cursor); 
                     setDrawing(true); 
                 } else { 
                     // Garde-fou anti double-clic accidentel élargi (5 pixels au lieu de 1)
                     const wallLength = Math.hypot(cursor.x - startPoint.x, cursor.y - startPoint.y);
                     if (wallLength < 5) return; 

                     const isClosing = chainStart && Math.hypot(cursor.x - chainStart.x, cursor.y - chainStart.y) < 0.1;

                     setWalls([...walls, { id: Date.now(), type: 'wall', x1: startPoint.x, y1: startPoint.y, x2: cursor.x, y2: cursor.y, thickness: 20 }]); 
                     
                     if (isClosing) {
                         setDrawing(false); 
                         setChainStart(null);
                     } else {
                         setStartPoint(cursor); 
                     }
                 }
             }
           }}>
        
        {mode === '2d' && (
            <>
                {(drawing || editingWallId) && activeTool === 'wall' && (
                    <div className="dimension-input-container">
                        <input ref={inputRef} value={inputValue} onChange={e=>setInputValue(e.target.value)} onKeyDown={handleInputSubmit} placeholder="Ex: 5" /> <span className="unit">m</span>
                    </div>
                )}
                
                <svg width="100%" height="100%">
                    <g transform={`translate(${view.x}, ${view.y}) scale(${view.zoom})`}>
                        <rect x="-50000" y="-50000" width="100000" height="100000" fill="#fff" />
                        
                        {cheminsVisuels.map((chemin, i) => {
                            const lineColor = hoveredWallId === chemin.id ? "#e74c3c" : "#2c3e50";
                            return (
                                <path 
                                    key={i} 
                                    d={chemin.d} 
                                    stroke={lineColor} 
                                    strokeWidth={chemin.thickness} 
                                    fill="none" 
                                    strokeLinecap="butt" 
                                    strokeLinejoin="miter" 
                                    strokeMiterlimit="3" 
                                />
                            );
                        })}

                        {walls.map(w => {
                            if (w.type === 'center') {
                                const size = 10 / view.zoom; 
                                return (
                                  <g key={w.id} 
                                     onMouseEnter={() => setHoveredWallId(w.id)} 
                                     onMouseLeave={() => setHoveredWallId(null)}
                                     onClick={(e) => { 
                                         if (drawing) return; 
                                         e.stopPropagation(); 
                                         setDragSelection([{id: w.id}]); 
                                     }}
                                     style={{cursor: 'move'}}
                                  >
                                    <line x1={w.x - size} y1={w.y} x2={w.x + size} y2={w.y} stroke={hoveredWallId === w.id ? "#e74c3c" : "#e67e22"} strokeWidth={2 / view.zoom} />
                                    <line x1={w.x} y1={w.y - size} x2={w.x} y2={w.y + size} stroke={hoveredWallId === w.id ? "#e74c3c" : "#e67e22"} strokeWidth={2 / view.zoom} />
                                    <circle cx={w.x} cy={w.y} r={size} fill="transparent" />
                                  </g>
                                );
                            }

                            if (w.type === 'wall' || !w.type) {
                                return (
                                    <line key={w.id} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} 
                                          stroke={ (joinState && joinState.firstId === w.id) ? "#e67e22" : "transparent" } 
                                          strokeWidth={w.thickness + 10} 
                                          onMouseEnter={() => setHoveredWallId(w.id)} 
                                          onMouseLeave={() => setHoveredWallId(null)} 
                                          onClick={(e) => { 
                                              if (drawing) return; 
                                              e.stopPropagation(); 
                                              if (joinState) { 
                                                  if (joinState.step === 1) { 
                                                      setJoinState({ step: 2, firstId: w.id }); 
                                                  } else if (joinState.step === 2) { 
                                                      if (w.id === joinState.firstId) return; 
                                                      if (Outils.creerRaccord) { 
                                                          const newWalls = Outils.creerRaccord(joinState.firstId, w.id, walls); 
                                                          setWalls(newWalls); 
                                                      } 
                                                      setJoinState(null); 
                                                  } 
                                                  return; 
                                              } 
                                              setEditingWallId(w.id); 
                                          }} 
                                          style={{cursor: 'pointer'}} />
                                );
                            }
                            return null;
                        })}

                        {showDimensions && walls.map(w => {
                            if (w.type === 'center') return null; 
                            const p = Outils.getTextePosition ? Outils.getTextePosition(w) : {x:0, y:0}; 
                            const d = Outils.pxToM ? Outils.pxToM(Math.hypot(w.x2-w.x1, w.y2-w.y1)) : "0";
                            return (
                                <g key={`t-${w.id}`} style={{pointerEvents:'none'}}>
                                    <text x={p.x} y={p.y} stroke="white" strokeWidth={4/view.zoom} fontSize={14/view.zoom} textAnchor="middle" fontWeight="bold" style={{paintOrder:'stroke'}}>{d}m</text>
                                    <text x={p.x} y={p.y} fill="#2c3e50" fontSize={14/view.zoom} textAnchor="middle" fontWeight="bold">{d}m</text>
                                </g>
                            );
                        })}

                        {guides.map((g, i) => <line key={i} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} stroke="#00cc00" strokeDasharray="5,5" strokeWidth={1.5/view.zoom} />)}
                        {snapIndicator && <circle cx={snapIndicator.x} cy={snapIndicator.y} r={6/view.zoom} fill="none" stroke={dragSelection?"#0066ff":"#ff00ff"} strokeWidth={2/view.zoom} />}
                        
                        <RenduFantome 
                            activeTool={activeTool} drawing={drawing} arcManager={arcManager} 
                            startPoint={startPoint} cursor={cursor} isOrtho={isOrtho} zoom={view.zoom} 
                        />
                    </g>
                </svg>
            </>
        )}

        {mode === '3d' && Outils.Apercu3D && <Outils.Apercu3D walls={walls} />}
      </div>
    </div>
  );
}

export default App;