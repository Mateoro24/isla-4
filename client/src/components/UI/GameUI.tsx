import { useState } from "react";
import { useBridgeGame } from "../../lib/stores/useBridgeGame";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import DiceRoller from "./DiceRoller";
import DiceHistory from "./DiceHistory";
import DraggableElement from "./DraggableElement";
import TeamSelector from "./TeamSelector";
import { Badge } from "./badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./alert-dialog";

// Component for togglable team progress display
function LeaderboardTable() {
  const [isVisible, setIsVisible] = useState(false);
  const [isCompact, setIsCompact] = useState(true);
  const { teams } = useBridgeGame();

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const toggleSize = () => {
    setIsCompact(!isCompact);
  };

  const getTeamColor = (color: string) => {
    const colorMap: { [key: string]: string } = {
      'rojo': '#ef4444',
      'azul': '#3b82f6', 
      'verde': '#22c55e',
      'amarillo': '#eab308',
      'púrpura': '#a855f7',
      'naranja': '#f97316'
    };
    return colorMap[color.toLowerCase()] || '#6b7280';
  };

  // Sort teams by progress (descending)
  const sortedTeams = [...teams].sort((a, b) => {
    const progressA = (a.planksToIsland / a.distanceToIsland) * 100;
    const progressB = (b.planksToIsland / b.distanceToIsland) * 100;
    return progressB - progressA;
  });

  return (
    <div className="flex flex-col space-y-2">
      <div className="flex items-center space-x-1">
        <Button
          onClick={toggleVisibility}
          size="sm"
          className="bg-black/80 border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black px-2 py-1 text-xs font-bold"
          style={{
            borderRadius: '4px',
            fontFamily: 'monospace'
          }}
        >
          {isVisible ? '📋 ✕' : '📋 ≡'}
        </Button>
        
        {isVisible && (
          <Button
            onClick={toggleSize}
            size="sm"
            className="bg-black/80 border border-gray-400 text-gray-400 hover:bg-gray-400 hover:text-black px-2 py-1 text-xs"
            style={{
              borderRadius: '4px',
              fontFamily: 'monospace'
            }}
          >
            {isCompact ? '⇱' : '⇲'}
          </Button>
        )}
      </div>
      
      {isVisible && (
        <div className={`bg-black/90 border border-cyan-400 rounded ${isCompact ? 'text-xs' : 'text-sm'}`}
          style={{
            fontFamily: 'monospace',
            width: isCompact ? 'fit-content' : 'auto',
            minWidth: isCompact ? '180px' : '250px'
          }}
        >
          <div className="bg-cyan-900/50 px-2 py-1 border-b border-cyan-400">
            <span className="text-cyan-300 font-bold">POSICIONES</span>
          </div>
          
          <div className="overflow-auto" style={{ maxHeight: isCompact ? '120px' : '200px' }}>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-600">
                  <th className="text-left px-2 py-1 text-cyan-300">#</th>
                  <th className="text-left px-1 py-1 text-cyan-300">Equipo</th>
                  <th className="text-center px-1 py-1 text-cyan-300">Actual</th>
                  <th className="text-center px-1 py-1 text-cyan-300">Meta</th>
                  {!isCompact && <th className="text-center px-1 py-1 text-cyan-300">%</th>}
                </tr>
              </thead>
              <tbody>
                {sortedTeams.map((team, index) => {
                  const progress = Math.round((team.planksToIsland / team.distanceToIsland) * 100);
                  const isWinning = progress === 100;
                  return (
                    <tr key={team.id} className={`${isWinning ? 'bg-green-900/30' : 'hover:bg-gray-800/50'} transition-colors`}>
                      <td className="px-2 py-1 text-white font-bold">{index + 1}</td>
                      <td className="px-1 py-1 flex items-center space-x-1">
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getTeamColor(team.color) }}
                        />
                        <span className={`text-white font-bold ${isCompact ? 'text-xs' : 'text-sm'}`}>
                          {team.color.charAt(0).toUpperCase() + team.color.slice(1)}
                        </span>
                        {isWinning && <span className="text-yellow-400">👑</span>}
                      </td>
                      <td className="text-center px-1 py-1 text-white font-bold">{team.planksToIsland}</td>
                      <td className="text-center px-1 py-1 text-gray-300">{team.distanceToIsland}</td>
                      {!isCompact && (
                        <td className="text-center px-1 py-1">
                          <span className={`font-bold ${
                            progress >= 80 ? 'text-green-400' :
                            progress >= 50 ? 'text-yellow-400' :
                            'text-gray-400'
                          }`}>
                            {progress}%
                          </span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact Game Info Component
function CompactGameInfo({ currentPlayer, currentRound, getCurrentTeamColor }: any) {
  const [isVisible, setIsVisible] = useState(true);

  return (
    <div className="flex items-center space-x-1">
      <Button
        onClick={() => setIsVisible(!isVisible)}
        size="sm"
        className="bg-black/80 border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black px-2 py-1 text-xs font-bold"
        style={{ borderRadius: '4px', fontFamily: 'monospace' }}
      >
        {isVisible ? '📊 ✕' : '📊 ◊'}
      </Button>
      
      {isVisible && currentPlayer && (
        <div className="bg-black/90 border border-cyan-400 rounded px-3 py-1 flex items-center space-x-2" style={{ fontFamily: 'monospace' }}>
          <span className="text-cyan-300 text-xs font-bold">R{currentRound}</span>
          <div className={`w-2 h-2 rounded-full bg-${getCurrentTeamColor()}-500`} />
          <span className="text-white text-xs font-bold">{currentPlayer.name}</span>
        </div>
      )}
    </div>
  );
}

// Compact Rules Component
function CompactRules() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="flex flex-col space-y-1">
      <Button
        onClick={() => setIsVisible(!isVisible)}
        size="sm"
        className="bg-black/80 border border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-black px-2 py-1 text-xs font-bold"
        style={{ borderRadius: '4px', fontFamily: 'monospace' }}
      >
        {isVisible ? '📜 ✕' : '📜 ≡'}
      </Button>
      
      {isVisible && (
        <div className="bg-black/90 border border-purple-400 rounded text-xs" style={{ fontFamily: 'monospace', maxWidth: '200px' }}>
          <div className="bg-purple-900/50 px-2 py-1 border-b border-purple-400">
            <span className="text-purple-300 font-bold">EFECTOS</span>
          </div>
          <div className="p-2 space-y-1 text-gray-300">
            <div>🎯1: +Tabla</div>
            <div>🔄2: Robar</div>
            <div>🤝3: +2 Tablas</div>
            <div>↔️4: Intercambiar</div>
            <div>❌5: -Tabla</div>
            <div>🎁6: Donar</div>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact Controls Component
function CompactControls() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="flex flex-col space-y-1">
      <Button
        onClick={() => setIsVisible(!isVisible)}
        size="sm"
        className="bg-black/80 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black px-2 py-1 text-xs font-bold"
        style={{ borderRadius: '4px', fontFamily: 'monospace' }}
      >
        {isVisible ? '⌨️ ✕' : '⌨️ ?'}
      </Button>
      
      {isVisible && (
        <div className="bg-black/90 border border-green-400 rounded text-xs" style={{ fontFamily: 'monospace' }}>
          <div className="bg-green-900/50 px-2 py-1 border-b border-green-400">
            <span className="text-green-300 font-bold">CONTROLES</span>
          </div>
          <div className="p-2 space-y-1 text-gray-300">
            <div>ESPACIO: Lanzar</div>
            <div>ENTER: Confirmar</div>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact NPC Indicator
function CompactNPCIndicator({ isNPCTurn, npcAction }: any) {
  if (!isNPCTurn) return null;

  return (
    <div className="bg-purple-900/90 border border-purple-400 rounded px-3 py-1 flex items-center space-x-2 animate-pulse" style={{ fontFamily: 'monospace' }}>
      <span className="text-purple-400 text-sm">🤖</span>
      <div className="text-purple-200 text-xs font-bold">{npcAction}</div>
    </div>
  );
}

// Component for exit button with confirmation
function ExitGameButton({ onBackToMenu }: { onBackToMenu?: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="sm"
          className="bg-red-800/80 border border-red-400 text-red-400 hover:bg-red-400 hover:text-black px-2 py-1 text-xs font-bold flex items-center space-x-1"
          style={{
            borderRadius: '4px',
            fontFamily: 'monospace'
          }}
        >
          <span>🚪</span>
          <span>SALIR</span>
        </Button>
      </AlertDialogTrigger>
      
      <AlertDialogContent className="bg-black/95 border-2 border-red-400 text-white max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-400 flex items-center space-x-2">
            <span>⚠️</span>
            <span>Abandonar Partida</span>
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-300">
            ¿Estás seguro que quieres abandonar la partida?
            <br /><br />
            <div className="bg-red-900/30 border border-red-600 rounded p-3 text-red-300">
              <strong>⚠️ Advertencia:</strong>
              <br />El juego seguirá sin ti, pero al finalizar en vez de ganar puntos terminarás perdiendo por abandono.
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <AlertDialogFooter className="space-x-2">
          <AlertDialogCancel className="bg-gray-700 hover:bg-gray-600 text-white border-gray-600">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onBackToMenu}
            className="bg-red-600 hover:bg-red-500 text-white font-bold"
          >
            Estoy Seguro, Abandonar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface GameUIProps {
  onBackToMenu?: () => void;
}

export default function GameUI({ onBackToMenu }: GameUIProps) {
  const { 
    teams, 
    players,
    currentPlayer, 
    gamePhase, 
    turnOrder,
    currentTurnIndex,
    currentRound,
    resetGame,
    winningTeam,
    lastLocalGameConfig,
    replayLastLocalGame,
    isNPCTurn,
    npcAction
  } = useBridgeGame();

  const getCurrentTeamColor = () => {
    if (!currentPlayer) return 'blue';
    return currentPlayer.teamColor.toLowerCase();
  };

  const getTeamProgress = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.planksToIsland : 0;
  };

  const getTeamDistance = () => {
    const team = teams.find(t => t.players.includes(currentPlayer?.id || ''));
    return team ? team.distanceToIsland : 8;
  };

  if (gamePhase === 'ended' && winningTeam) {
    const winningTeamData = teams.find(team => team.id === winningTeam);

    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-50">
        <Card className="bg-black/90 border-4 border-yellow-400 text-center max-w-md">
          <CardHeader>
            <CardTitle className="text-4xl font-bold text-yellow-400 mb-4">
              🏆 ¡VICTORIA! 🏆
            </CardTitle>
            <div className="text-2xl text-white mb-2">
              ¡Equipo <span className={`font-bold text-${winningTeamData?.color.toLowerCase()}-400`}>
                {winningTeamData?.color}
              </span> Ganó!
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-cyan-300">
                ¡Construyó exitosamente un puente a la isla con {winningTeamData?.planksToIsland} tablas!
              </p>
              <div className="bg-cyan-900/30 rounded p-3 border border-cyan-600">
                <p className="text-cyan-200 font-bold mb-2">Jugadores Ganadores:</p>
                <div className="space-y-1">
                  {winningTeamData?.players.map(playerId => {
                    const player = players.find(p => p.id === playerId);
                    return player ? (
                      <div key={playerId} className="text-white text-sm">
                        🏆 {player.name}
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
              <div className="space-y-4 pt-4">
                {/* Show replay button only for local games */}
                {lastLocalGameConfig && (
                  <Button 
                    onClick={replayLastLocalGame}
                    className="w-full bg-cyan-600 hover:bg-cyan-500 text-black font-bold"
                  >
                    🎮 Jugar de Nuevo 🎮
                  </Button>
                )}
                {onBackToMenu && (
                  <Button 
                    onClick={onBackToMenu}
                    className="w-full bg-amber-600 hover:bg-amber-500 text-black font-bold"
                  >
                    📋 Volver al Menú 📋
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Compact Top UI Bar */}
      <div className="absolute top-4 left-4 right-4 z-50 flex justify-between items-start pointer-events-none">
        {/* Left side - NPC Indicator */}
        <div className="pointer-events-auto">
          <CompactNPCIndicator isNPCTurn={isNPCTurn} npcAction={npcAction} />
        </div>

        {/* Center - Game Info */}
        <div className="pointer-events-auto">
          <CompactGameInfo 
            currentPlayer={currentPlayer} 
            currentRound={currentRound} 
            getCurrentTeamColor={getCurrentTeamColor} 
          />
        </div>

        {/* Right side - Controls and Exit */}
        <div className="flex items-start space-x-2 pointer-events-auto">
          <LeaderboardTable />
          <ExitGameButton onBackToMenu={onBackToMenu} />
        </div>
      </div>

      {/* Draggable Dice History - More compact position */}
      <DraggableElement initialPosition={{ x: 20, y: 100 }} className="pointer-events-auto">
        <DiceHistory />
      </DraggableElement>

      {/* Draggable Dice Roller - More compact position */} 
      <DraggableElement initialPosition={{ x: 20, y: 400 }} className="pointer-events-auto">
        <DiceRoller />
      </DraggableElement>

      {/* Team Selection Modal */}
      <TeamSelector />

      {/* Compact Bottom Controls */}
      <div className="absolute bottom-4 left-4 pointer-events-auto">
        <CompactRules />
      </div>

      <div className="absolute bottom-4 right-4 pointer-events-auto">
        <CompactControls />
      </div>
    </div>
  );
}