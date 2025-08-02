import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

// Game room interface
interface GameRoom {
  id: string;
  hostId: string;
  hostName: string;
  numTeams: number;
  playersPerTeam: number;
  totalPlanks: number;
  players: Array<{
    id: string;
    name: string;
    isHost: boolean;
  }>;
  status: 'waiting' | 'playing' | 'finished';
  createdAt: Date;
  maxPlayers: number;
  currentPlayers: number;
  gameState?: {
    currentTurnIndex: number;
    currentPlayerId: string;
    currentRound: number;
    turnOrder: string[];
    teams: Array<{
      id: string;
      color: string;
      planksToIsland: number;
      distanceToIsland: number;
      players: string[];
    }>;
    diceHistory: Array<{
      playerId: string;
      playerName: string;
      diceValue: number;
      effect: string;
      timestamp: Date;
    }>;
    winningTeam?: string;
  };
}

// In-memory storage for game rooms
const gameRooms = new Map<string, GameRoom>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate unique room ID
  const generateRoomId = (): string => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  // Create new game room
  app.post('/api/rooms/create', (req, res) => {
    try {
      const { hostId, hostName, numTeams, playersPerTeam } = req.body;
      
      if (!hostId || !hostName || !numTeams || !playersPerTeam) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (numTeams < 3 || numTeams > 6) {
        return res.status(400).json({ error: 'Teams must be between 3 and 6' });
      }

      if (playersPerTeam < 2 || playersPerTeam > 4) {
        return res.status(400).json({ error: 'Players per team must be between 2 and 4' });
      }

      const roomId = generateRoomId();
      const maxPlayers = numTeams * playersPerTeam;
      const totalPlanks = numTeams === 3 ? 6 : numTeams === 4 ? 8 : numTeams === 5 ? 10 : 12;

      const room: GameRoom = {
        id: roomId,
        hostId,
        hostName,
        numTeams,
        playersPerTeam,
        totalPlanks,
        players: [{
          id: hostId,
          name: hostName,
          isHost: true
        }],
        status: 'waiting',
        createdAt: new Date(),
        maxPlayers,
        currentPlayers: 1
      };

      gameRooms.set(roomId, room);

      res.json({
        success: true,
        room: {
          id: roomId,
          numTeams,
          playersPerTeam,
          totalPlanks,
          maxPlayers,
          currentPlayers: 1
        }
      });
    } catch (error) {
      console.error('Error creating room:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get list of available rooms
  app.get('/api/rooms/list', (req, res) => {
    try {
      const availableRooms = Array.from(gameRooms.values())
        .filter(room => room.status === 'waiting' && room.currentPlayers < room.maxPlayers)
        .map(room => ({
          id: room.id,
          hostName: room.hostName,
          numTeams: room.numTeams,
          playersPerTeam: room.playersPerTeam,
          totalPlanks: room.totalPlanks,
          currentPlayers: room.currentPlayers,
          maxPlayers: room.maxPlayers,
          createdAt: room.createdAt
        }));

      res.json({ rooms: availableRooms });
    } catch (error) {
      console.error('Error listing rooms:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Join a room
  app.post('/api/rooms/:roomId/join', (req, res) => {
    try {
      const { roomId } = req.params;
      const { playerId, playerName } = req.body;

      if (!playerId || !playerName) {
        return res.status(400).json({ error: 'Missing player information' });
      }

      const room = gameRooms.get(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (room.status !== 'waiting') {
        return res.status(400).json({ error: 'Room is not accepting new players' });
      }

      if (room.currentPlayers >= room.maxPlayers) {
        return res.status(400).json({ error: 'Room is full' });
      }

      // Check if player already in room
      if (room.players.some(p => p.id === playerId)) {
        return res.status(400).json({ error: 'Player already in room' });
      }

      // Add player to room
      room.players.push({
        id: playerId,
        name: playerName,
        isHost: false
      });
      room.currentPlayers = room.players.length;

      gameRooms.set(roomId, room);

      res.json({
        success: true,
        room: {
          id: room.id,
          players: room.players,
          currentPlayers: room.currentPlayers,
          maxPlayers: room.maxPlayers
        }
      });
    } catch (error) {
      console.error('Error joining room:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get room details
  app.get('/api/rooms/:roomId', (req, res) => {
    try {
      const { roomId } = req.params;
      const room = gameRooms.get(roomId);
      
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      res.json({
        id: room.id,
        hostName: room.hostName,
        numTeams: room.numTeams,
        playersPerTeam: room.playersPerTeam,
        totalPlanks: room.totalPlanks,
        players: room.players,
        currentPlayers: room.currentPlayers,
        maxPlayers: room.maxPlayers,
        status: room.status,
        gameState: room.gameState
      });
    } catch (error) {
      console.error('Error getting room:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Start game (host only)
  app.post('/api/rooms/:roomId/start', (req, res) => {
    try {
      const { roomId } = req.params;
      const { hostId } = req.body;

      const room = gameRooms.get(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (room.hostId !== hostId) {
        return res.status(403).json({ error: 'Only host can start the game' });
      }

      if (room.currentPlayers < room.maxPlayers) {
        return res.status(400).json({ error: 'Not enough players to start' });
      }

      // Initialize game state
      const teamColors = ['Rojo', 'Azul', 'Verde', 'Amarillo', 'Púrpura', 'Naranja'];
      const teams = Array.from({ length: room.numTeams }, (_, index) => ({
        id: `team-${index + 1}`,
        color: teamColors[index] || `Equipo${index + 1}`,
        planksToIsland: 0,
        distanceToIsland: room.totalPlanks,
        players: room.players
          .filter((_, playerIndex) => Math.floor(playerIndex / room.playersPerTeam) === index)
          .map(p => p.id)
      }));

      // Create turn order (round-based: A players first, then B players, etc.)
      const turnOrder: string[] = [];
      for (let playerIndex = 0; playerIndex < room.playersPerTeam; playerIndex++) {
        for (let teamIndex = 0; teamIndex < room.numTeams; teamIndex++) {
          const playerInTeam = room.players[teamIndex * room.playersPerTeam + playerIndex];
          if (playerInTeam) {
            turnOrder.push(playerInTeam.id);
          }
        }
      }

      // Host always starts first in online games
      const hostIndex = turnOrder.findIndex(id => id === room.hostId);
      const randomStartIndex = hostIndex >= 0 ? hostIndex : 0;
      
      console.log('Created turn order:', turnOrder);
      console.log('Random starting player index:', randomStartIndex);
      console.log('Starting player:', turnOrder[randomStartIndex]);
      console.log('Players in room:', room.players.map(p => ({ id: p.id, name: p.name })));

      room.status = 'playing';
      room.gameState = {
        currentTurnIndex: randomStartIndex,
        currentPlayerId: turnOrder[randomStartIndex],
        currentRound: 1,
        turnOrder,
        teams,
        diceHistory: []
      };

      gameRooms.set(roomId, room);

      res.json({ 
        success: true,
        gameState: room.gameState
      });
    } catch (error) {
      console.error('Error starting game:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Roll dice in online game
  app.post('/api/rooms/:roomId/roll-dice', (req, res) => {
    try {
      const { roomId } = req.params;
      const { playerId, diceValue } = req.body;

      if (!playerId || !diceValue) {
        return res.status(400).json({ error: 'Missing playerId or diceValue' });
      }

      const room = gameRooms.get(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      if (room.status !== 'playing' || !room.gameState) {
        return res.status(400).json({ error: 'Game not in playing state' });
      }

      // Verify it's the current player's turn
      if (room.gameState.currentPlayerId !== playerId) {
        return res.status(400).json({ error: 'Not your turn' });
      }

      // Apply dice effect logic
      const currentTeam = room.gameState.teams.find(team => team.players.includes(playerId));
      if (!currentTeam) {
        return res.status(400).json({ error: 'Player team not found' });
      }

      let effectMessage = "";
      const newTeams = [...room.gameState.teams];

      // Simple dice effects for online game
      switch (diceValue) {
        case 1: // Add plank to island
          currentTeam.planksToIsland += 1;
          currentTeam.distanceToIsland = Math.max(0, room.totalPlanks - currentTeam.planksToIsland);
          effectMessage = `${room.players.find(p => p.id === playerId)?.name} añadió una tabla a su puente`;
          break;

        case 2: // Steal plank from other team
          const victimTeam = newTeams.filter(t => t.id !== currentTeam.id && t.planksToIsland > 0)[Math.floor(Math.random() * newTeams.filter(t => t.id !== currentTeam.id && t.planksToIsland > 0).length)];
          if (victimTeam) {
            victimTeam.planksToIsland -= 1;
            victimTeam.distanceToIsland = Math.max(0, room.totalPlanks - victimTeam.planksToIsland);
            currentTeam.planksToIsland += 1;
            currentTeam.distanceToIsland = Math.max(0, room.totalPlanks - currentTeam.planksToIsland);
            effectMessage = `${room.players.find(p => p.id === playerId)?.name} robó una tabla del equipo ${victimTeam.color}`;
          } else {
            effectMessage = `${room.players.find(p => p.id === playerId)?.name} no pudo robar ninguna tabla`;
          }
          break;

        case 3: // Add plank to self and another team
          currentTeam.planksToIsland += 1;
          currentTeam.distanceToIsland = Math.max(0, room.totalPlanks - currentTeam.planksToIsland);
          const randomTeam = newTeams.filter(t => t.id !== currentTeam.id)[Math.floor(Math.random() * newTeams.filter(t => t.id !== currentTeam.id).length)];
          if (randomTeam) {
            randomTeam.planksToIsland += 1;
            randomTeam.distanceToIsland = Math.max(0, room.totalPlanks - randomTeam.planksToIsland);
            effectMessage = `${room.players.find(p => p.id === playerId)?.name} añadió una tabla a su puente y al equipo ${randomTeam.color}`;
          }
          break;

        case 4: // Switch total planks with another team
          const switchTeam = newTeams.filter(t => t.id !== currentTeam.id)[Math.floor(Math.random() * newTeams.filter(t => t.id !== currentTeam.id).length)];
          if (switchTeam) {
            const tempPlanks = currentTeam.planksToIsland;
            currentTeam.planksToIsland = switchTeam.planksToIsland;
            switchTeam.planksToIsland = tempPlanks;
            currentTeam.distanceToIsland = Math.max(0, room.totalPlanks - currentTeam.planksToIsland);
            switchTeam.distanceToIsland = Math.max(0, room.totalPlanks - switchTeam.planksToIsland);
            effectMessage = `${room.players.find(p => p.id === playerId)?.name} intercambió progreso con el equipo ${switchTeam.color}`;
          }
          break;

        case 5: // Lose a plank
          if (currentTeam.planksToIsland > 0) {
            currentTeam.planksToIsland -= 1;
            currentTeam.distanceToIsland = Math.max(0, room.totalPlanks - currentTeam.planksToIsland);
            effectMessage = `${room.players.find(p => p.id === playerId)?.name} perdió una tabla de su puente`;
          } else {
            effectMessage = `${room.players.find(p => p.id === playerId)?.name} no tenía tablas que perder`;
          }
          break;

        case 6: // Give plank to another team
          if (currentTeam.planksToIsland > 0) {
            currentTeam.planksToIsland -= 1;
            currentTeam.distanceToIsland = Math.max(0, room.totalPlanks - currentTeam.planksToIsland);
            const giftTeam = newTeams.filter(t => t.id !== currentTeam.id)[Math.floor(Math.random() * newTeams.filter(t => t.id !== currentTeam.id).length)];
            if (giftTeam) {
              giftTeam.planksToIsland += 1;
              giftTeam.distanceToIsland = Math.max(0, room.totalPlanks - giftTeam.planksToIsland);
              effectMessage = `${room.players.find(p => p.id === playerId)?.name} regaló una tabla al equipo ${giftTeam.color}`;
            }
          } else {
            effectMessage = `${room.players.find(p => p.id === playerId)?.name} no tenía tablas que regalar`;
          }
          break;
      }

      // Add to dice history
      room.gameState.diceHistory.push({
        playerId,
        playerName: room.players.find(p => p.id === playerId)?.name || 'Jugador Desconocido',
        diceValue,
        effect: effectMessage,
        timestamp: new Date()
      });

      // Update teams
      room.gameState.teams = newTeams;

      // Check for winning team
      const winningTeam = newTeams.find(team => team.planksToIsland >= room.totalPlanks);
      if (winningTeam) {
        room.gameState.winningTeam = winningTeam.id;
        room.status = 'finished';
      }

      // Advance to next player
      const nextTurnIndex = (room.gameState.currentTurnIndex + 1) % room.gameState.turnOrder.length;
      room.gameState.currentTurnIndex = nextTurnIndex;
      room.gameState.currentPlayerId = room.gameState.turnOrder[nextTurnIndex];

      // Check if we completed a round
      if (nextTurnIndex === 0) {
        room.gameState.currentRound += 1;
      }

      gameRooms.set(roomId, room);

      res.json({
        success: true,
        gameState: room.gameState,
        effectMessage
      });
    } catch (error) {
      console.error('Error rolling dice:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Leave room
  app.post('/api/rooms/:roomId/leave', (req, res) => {
    try {
      const { roomId } = req.params;
      const { playerId } = req.body;

      const room = gameRooms.get(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }

      // Remove player from room
      room.players = room.players.filter(p => p.id !== playerId);
      room.currentPlayers = room.players.length;

      // If host left, delete room or assign new host
      if (room.hostId === playerId) {
        if (room.players.length === 0) {
          gameRooms.delete(roomId);
          return res.json({ success: true, roomDeleted: true });
        } else {
          // Assign new host
          room.hostId = room.players[0].id;
          room.hostName = room.players[0].name;
          room.players[0].isHost = true;
        }
      }

      gameRooms.set(roomId, room);

      res.json({ success: true });
    } catch (error) {
      console.error('Error leaving room:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Roll dice endpoint for online games
  app.post('/api/rooms/:roomId/roll-dice', (req, res) => {
    try {
      const { roomId } = req.params;
      const { playerId, diceValue } = req.body;

      const room = gameRooms.get(roomId);
      if (!room || !room.gameState) {
        return res.status(404).json({ error: 'Room or game state not found' });
      }

      // Validate it's the player's turn
      if (room.gameState.currentPlayerId !== playerId) {
        return res.status(400).json({ error: 'Not your turn' });
      }

      // Validate dice value
      if (!diceValue || diceValue < 1 || diceValue > 6) {
        return res.status(400).json({ error: 'Invalid dice value' });
      }

      const player = room.players.find(p => p.id === playerId);
      if (!player) {
        return res.status(404).json({ error: 'Player not found' });
      }

      // Apply dice effect
      const { updatedTeams, effectMessage } = applyDiceEffect(
        diceValue, 
        playerId, 
        room.gameState.teams, 
        room.players
      );

      // Add to history
      const historyEntry = {
        playerId,
        playerName: player.name,
        diceValue,
        effect: effectMessage,
        timestamp: new Date()
      };

      // Check for win condition
      const winningTeam = updatedTeams.find(team => team.planksToIsland >= team.distanceToIsland);

      // Update game state
      let nextTurnIndex = (room.gameState.currentTurnIndex + 1) % room.gameState.turnOrder.length;
      const nextPlayerId = room.gameState.turnOrder[nextTurnIndex];
      const totalPlayers = room.gameState.turnOrder.length;
      const newRound = Math.floor(nextTurnIndex / totalPlayers) + 1;

      console.log(`Turn advancing: ${room.gameState.currentTurnIndex} -> ${nextTurnIndex}, Player: ${room.gameState.currentPlayerId} -> ${nextPlayerId}`);

      room.gameState = {
        ...room.gameState,
        teams: updatedTeams,
        currentTurnIndex: nextTurnIndex,
        currentPlayerId: nextPlayerId,
        currentRound: newRound,
        diceHistory: [historyEntry, ...room.gameState.diceHistory.slice(0, 19)], // Keep last 20
        winningTeam: winningTeam?.id
      };

      if (winningTeam) {
        room.status = 'finished';
        console.log(`Game finished! Winning team: ${winningTeam.color}`);
      }

      gameRooms.set(roomId, room);

      console.log('Updated game state:', {
        currentTurnIndex: room.gameState.currentTurnIndex,
        currentPlayerId: room.gameState.currentPlayerId,
        currentRound: room.gameState.currentRound,
        teamsProgress: room.gameState.teams.map(t => ({ color: t.color, planks: t.planksToIsland }))
      });

      res.json({
        success: true,
        gameState: room.gameState,
        effectMessage
      });
    } catch (error) {
      console.error('Error rolling dice:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Helper function to apply dice effects
  function applyDiceEffect(
    diceValue: number, 
    playerId: string, 
    teams: any[], 
    players: any[]
  ): { updatedTeams: any[], effectMessage: string } {
    const updatedTeams = [...teams];
    const currentTeam = updatedTeams.find(team => team.players.includes(playerId));
    const currentPlayer = players.find(p => p.id === playerId);
    
    let effectMessage = '';

    switch (diceValue) {
      case 1: // Add plank to island
        if (currentTeam) {
          currentTeam.planksToIsland = Math.min(
            currentTeam.planksToIsland + 1, 
            currentTeam.distanceToIsland
          );
          effectMessage = `${currentPlayer?.name} añadió una tabla a la isla`;
        }
        break;
      
      case 2: // Steal plank from another team
        const victimTeam = updatedTeams
          .filter(team => team.id !== currentTeam?.id && team.planksToIsland > 0)
          .sort(() => Math.random() - 0.5)[0];
        
        if (victimTeam && currentTeam) {
          victimTeam.planksToIsland = Math.max(0, victimTeam.planksToIsland - 1);
          currentTeam.planksToIsland = Math.min(
            currentTeam.planksToIsland + 1, 
            currentTeam.distanceToIsland
          );
          effectMessage = `${currentPlayer?.name} robó una tabla del equipo ${victimTeam.color}`;
        } else {
          effectMessage = `${currentPlayer?.name} no pudo robar tablas (no hay equipos válidos)`;
        }
        break;
      
      case 3: // Add plank to self and another team
        if (currentTeam) {
          currentTeam.planksToIsland = Math.min(
            currentTeam.planksToIsland + 1, 
            currentTeam.distanceToIsland
          );
          
          const beneficiaryTeam = updatedTeams
            .filter(team => team.id !== currentTeam.id)
            .sort(() => Math.random() - 0.5)[0];
          
          if (beneficiaryTeam) {
            beneficiaryTeam.planksToIsland = Math.min(
              beneficiaryTeam.planksToIsland + 1, 
              beneficiaryTeam.distanceToIsland
            );
            effectMessage = `${currentPlayer?.name} añadió una tabla para sí mismo y para el equipo ${beneficiaryTeam.color}`;
          }
        }
        break;
      
      case 4: // Exchange planks with another team
        const exchangeTeam = updatedTeams
          .filter(team => team.id !== currentTeam?.id)
          .sort(() => Math.random() - 0.5)[0];
        
        if (exchangeTeam && currentTeam) {
          const tempPlanks = currentTeam.planksToIsland;
          currentTeam.planksToIsland = exchangeTeam.planksToIsland;
          exchangeTeam.planksToIsland = tempPlanks;
          effectMessage = `${currentPlayer?.name} intercambió tablas con el equipo ${exchangeTeam.color}`;
        }
        break;
      
      case 5: // Lose a plank
        if (currentTeam) {
          currentTeam.planksToIsland = Math.max(0, currentTeam.planksToIsland - 1);
          effectMessage = `${currentPlayer?.name} perdió una tabla`;
        }
        break;
      
      case 6: // Give plank to another team
        const recipientTeam = updatedTeams
          .filter(team => team.id !== currentTeam?.id)
          .sort(() => Math.random() - 0.5)[0];
        
        if (recipientTeam && currentTeam && currentTeam.planksToIsland > 0) {
          currentTeam.planksToIsland = Math.max(0, currentTeam.planksToIsland - 1);
          recipientTeam.planksToIsland = Math.min(
            recipientTeam.planksToIsland + 1, 
            recipientTeam.distanceToIsland
          );
          effectMessage = `${currentPlayer?.name} donó una tabla al equipo ${recipientTeam.color}`;
        } else {
          effectMessage = `${currentPlayer?.name} no tenía tablas para donar`;
        }
        break;
    }

    return { updatedTeams, effectMessage };
  }

  const httpServer = createServer(app);

  return httpServer;
}
