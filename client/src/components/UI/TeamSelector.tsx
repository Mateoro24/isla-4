import React from "react";
import { useBridgeGame, Team } from "../../lib/stores/useBridgeGame";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Button } from "./button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

export default function TeamSelector() {
  const { pendingDiceEffect, applySelectedTeamEffect, setPendingDiceEffect } = useBridgeGame();
  const [selectedTeamId, setSelectedTeamId] = React.useState<string>("");
  const [autoSelectTimer, setAutoSelectTimer] = React.useState<number>(0);

  // Auto-select timer
  React.useEffect(() => {
    if (pendingDiceEffect?.needsTeamSelection) {
      setAutoSelectTimer(20);
      
      const countdown = setInterval(() => {
        setAutoSelectTimer(prev => {
          if (prev <= 1) {
            clearInterval(countdown);
            // Auto-select random team using setTimeout to avoid render issues
            setTimeout(() => {
              const randomTeamId = pendingDiceEffect.availableTeams[
                Math.floor(Math.random() * pendingDiceEffect.availableTeams.length)
              ]?.id;
              if (randomTeamId) {
                applySelectedTeamEffect(randomTeamId);
              }
            }, 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdown);
    }
  }, [pendingDiceEffect?.needsTeamSelection, pendingDiceEffect?.availableTeams, applySelectedTeamEffect]);

  if (!pendingDiceEffect?.needsTeamSelection) return null;

  const getEffectDescription = () => {
    switch (pendingDiceEffect.selectionType) {
      case 'steal':
        return "Robar una tabla de otro equipo";
      case 'give':
        return "Dar una tabla adicional a otro equipo";
      case 'switch':
        return "Intercambiar tablas con otro equipo";
      case 'donate':
        return "Añadir una tabla nueva a otro equipo";
      default:
        return "Seleccionar equipo";
    }
  };

  const getDiceIcon = (value: number) => {
    const icons = { 1: "🎯", 2: "🔄", 3: "🤝", 4: "↔️", 5: "❌", 6: "🎁" };
    return icons[value as keyof typeof icons] || "🎲";
  };

  const handleConfirmSelection = () => {
    if (selectedTeamId) {
      setAutoSelectTimer(0); // Clear timer when manually confirming
      // Use setTimeout to avoid render issues
      setTimeout(() => {
        applySelectedTeamEffect(selectedTeamId);
      }, 0);
    }
  };

  const handleCancel = () => {
    setAutoSelectTimer(0); // Clear timer when cancelling
    // Simply clear the pending effect without applying any changes
    setPendingDiceEffect(null);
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

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-[100]">
      <Card className="bg-black/90 border-4 border-yellow-400 max-w-md w-full mx-4 relative">
        <CardHeader>
          <CardTitle className="text-yellow-400 text-center flex items-center justify-center gap-2">
            <span className="text-3xl">{getDiceIcon(pendingDiceEffect.diceResult)}</span>
            <span>Resultado: {pendingDiceEffect.diceResult}</span>
          </CardTitle>
          <p className="text-cyan-300 text-center text-sm">
            {getEffectDescription()}
          </p>
          {/* Auto-select countdown timer */}
          <div className="text-red-400 text-center text-sm font-bold animate-pulse bg-red-900/20 rounded p-2 border border-red-600">
            ⏰ Selección automática en: {autoSelectTimer}s
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div>
            <label className="text-white text-sm font-bold mb-3 block">
              Selecciona el equipo objetivo:
            </label>
            
            <div className="grid gap-2">
              {pendingDiceEffect.availableTeams.map((team: Team) => (
                <button
                  key={team.id}
                  onClick={() => setSelectedTeamId(team.id)}
                  className={`
                    flex items-center gap-3 p-3 rounded border-2 transition-all
                    ${selectedTeamId === team.id 
                      ? 'border-yellow-400 bg-yellow-400/20 text-yellow-300' 
                      : 'border-gray-600 bg-gray-800 text-white hover:bg-gray-700 hover:border-gray-500'
                    }
                  `}
                >
                  <div 
                    className="w-4 h-4 rounded-full border border-gray-400 flex-shrink-0"
                    style={{ backgroundColor: getTeamColor(team.color) }}
                  />
                  <div className="flex-1 text-left">
                    <div className="font-bold">Equipo {team.color}</div>
                    <div className="text-xs text-gray-400">
                      {team.planksToIsland} tablas de {team.distanceToIsland}
                    </div>
                  </div>
                  {selectedTeamId === team.id && (
                    <div className="text-yellow-400 text-lg">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {pendingDiceEffect.selectionType === 'steal' && (
            <div className="bg-red-900/30 border border-red-600 rounded p-2">
              <p className="text-red-300 text-xs">
                ⚠️ Si el equipo seleccionado no tiene tablas, perderás este efecto.
              </p>
            </div>
          )}

          {pendingDiceEffect.selectionType === 'donate' && (
            <div className="bg-orange-900/30 border border-orange-600 rounded p-2">
              <p className="text-orange-300 text-xs">
                ⚠️ Necesitas al menos 1 tabla para poder donar.
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleConfirmSelection}
              disabled={!selectedTeamId}
              className="flex-1 bg-green-600 hover:bg-green-500 text-white font-bold"
            >
              ✓ Confirmar
            </Button>
            
            <Button
              onClick={handleCancel}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              ✗ Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}