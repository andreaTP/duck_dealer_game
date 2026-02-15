import React from 'react';
import { Line, Circle, G } from 'react-native-svg';
import { Route as RouteType, Planet, Comet, Player } from '@duck-dealer/shared';

interface RouteProps {
  route: RouteType;
  planets: Planet[];
  comets: Comet[];
  players: Player[];
}

export default function Route({ route, planets, comets, players }: RouteProps) {
  const planetA = planets.find(p => p.id === route.planetA);
  const planetB = planets.find(p => p.id === route.planetB);
  if (!planetA || !planetB) return null;

  const routeComets = route.comets.map(cId => comets.find(c => c.id === cId)).filter(Boolean) as Comet[];

  return (
    <G>
      {/* Route line */}
      <Line
        x1={planetA.x}
        y1={planetA.y}
        x2={planetB.x}
        y2={planetB.y}
        stroke="#444"
        strokeWidth={1}
        strokeDasharray="4,4"
      />

      {/* Comets along the route */}
      {routeComets.map(comet => {
        const playerOnComet = players.find(p => p.cometId === comet.id);
        return (
          <G key={comet.id}>
            <Circle
              cx={comet.x}
              cy={comet.y}
              r={comet.routeCube ? 6 : 4}
              fill={comet.routeCube
                ? (players.find(p => p.id === comet.routeCube)?.color || '#888')
                : '#666'
              }
              stroke={comet.routeCube ? '#fff' : '#555'}
              strokeWidth={0.5}
            />
            {playerOnComet && (
              <Circle
                cx={comet.x}
                cy={comet.y - 10}
                r={5}
                fill={playerOnComet.color}
                stroke="#fff"
                strokeWidth={1}
              />
            )}
          </G>
        );
      })}
    </G>
  );
}
