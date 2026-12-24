import { useEffect, useRef } from 'react';
import type { LandmarkConfig } from '@/types/campus';
import { coastalPiers, COASTAL_PIER_WIDTH } from '../coastalPiers';

export const MAP_WIDTH = 872;
export const MAP_HEIGHT = 512;
export const EMBLEM_ISLET = [8, 16.5] as const;

export function mapPoint(x: number, z: number): [number, number] {
  return [436 + x * 16, 188 + z * 16];
}

const SHORE: [number, number, number][] = [
  [-24.5, 7.7, 2], [-25.5, -10, 2.3], [-21, 15.4, 2.6], [...EMBLEM_ISLET, 3],
  [23, 11.8, 2.9], [-13.8, -9.9, 1.4], [6, -9.5, 1.6],
];

function polygon(context: CanvasRenderingContext2D, x: number, y: number, radius: number, sides = 6) {
  context.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = i * Math.PI * 2 / sides + Math.PI / 6;
    const px = x + Math.cos(angle) * radius, py = y + Math.sin(angle) * radius;
    if (!i) context.moveTo(px, py); else context.lineTo(px, py);
  }
  context.closePath();
}

/** Static map art drawn once per filter change. Interactive labels are native HTML buttons. */
export function CampusMapArt({ landmarks, campus }: {
  landmarks: LandmarkConfig[];
  campus: 'overview' | 'boai' | 'tianmu';
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = ref.current?.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    const water = context.createLinearGradient(0, 0, MAP_WIDTH, MAP_HEIGHT);
    water.addColorStop(0, '#c5e9e1');
    water.addColorStop(.48, '#9bd5d2');
    water.addColorStop(1, '#659fac');
    context.fillStyle = water;
    context.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

    context.lineCap = 'round';
    for (let row = 8; row < MAP_HEIGHT; row += 16) for (let col = ((row * 7) % 71) - 52; col < MAP_WIDTH; col += 69) {
      const x = col + Math.sin(row * .12 + col * .07) * 13;
      const y = row + Math.cos(col * .08) * 4;
      const length = 16 + (Math.sin(col * .15 + row * .04) + 1) * 17;
      for (const offset of [0, 3]) {
        context.beginPath();
        context.moveTo(x + offset * 2, y + offset);
        context.bezierCurveTo(x + length * .3, y - 4 + offset, x + length * .69, y + 4 + offset, x + length, y - 1 + offset);
        context.strokeStyle = offset ? '#276a8b38' : '#e5fff4b8';
        context.lineWidth = offset ? 1 : 1.5;
        context.stroke();
      }
    }
    for (const [x, z, radius] of SHORE) {
      const [px, py] = mapPoint(x, z);
      polygon(context, px, py + 4, radius * 17, 8);
      context.fillStyle = '#d6efe6'; context.fill();
      polygon(context, px, py, radius * 15, 8);
      context.fillStyle = '#e0d9b8'; context.fill();
      polygon(context, px, py - 3, radius * 11, 8);
      context.fillStyle = '#bdd2a2'; context.fill();
      for (let i = 0; i < 3; i++) {
        polygon(context, px + (i - 1) * radius * 4, py - 4 + i * 3, radius * 2.2, 6);
        context.fillStyle = ['#638e72', '#88a982', '#749b79'][i]; context.fill();
      }
    }

    for (const pier of coastalPiers) {
      const [x, y] = mapPoint(pier.position[0], pier.position[2]);
      const [right, end] = mapPoint(pier.position[0] + COASTAL_PIER_WIDTH / 2, pier.position[2] + pier.length / 2);
      const halfWidth = right - x, halfLength = end - y;
      context.save();
      context.translate(x, y);
      context.rotate(-pier.rotation);
      context.fillStyle = '#78513c';
      context.fillRect(-halfWidth - 1, -halfLength, halfWidth * 2 + 2, halfLength * 2 + 2);
      for (let row = -halfLength; row < halfLength; row += 7) {
        context.fillStyle = '#cc9b72';
        context.fillRect(-halfWidth, row, halfWidth * 2, Math.min(6, halfLength - row));
      }
      context.font = '900 13px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      for (const [index, character] of Array.from(pier.label).entries()) {
        const offset = halfLength * (-.04 + index * .5);
        context.lineWidth = 1.5;
        context.strokeStyle = '#ebc396';
        context.strokeText(character, 0, offset + .85);
        context.fillStyle = '#462b1c';
        context.fillText(character, 0, offset);
      }
      context.restore();
    }

    const tiles = landmarks.map(landmark => {
      const [x, y] = mapPoint(landmark.position[0], landmark.position[2]);
      const focused = campus === 'overview' || campus === landmark.campus;
      return { landmark, x, y, focused };
    });
    for (const {x, y} of tiles) {
      for (const radius of [109, 102, 96]) {
        polygon(context, x, y + 6, radius);
        context.strokeStyle = radius === 102 ? '#f2fff0ba' : '#4fa5ab80';
        context.lineWidth = radius === 102 ? 2 : 4;
        context.stroke();
      }
    }
    for (const tile of tiles) {
      const raised = tile.landmark.position[1];
      polygon(context, tile.x, tile.y + 7 + raised * 3, 93);
      context.fillStyle = '#65aaaa'; context.fill();
      polygon(context, tile.x, tile.y + 5 + raised * 3, 91);
      context.fillStyle = tile.landmark.campus === 'boai' ? '#ba967c' : '#729e87'; context.fill();
    }
    for (const tile of tiles) {
      polygon(context, tile.x, tile.y, 91);
      const gradient = context.createLinearGradient(tile.x - 70, tile.y - 70, tile.x + 60, tile.y + 66);
      const boai = tile.landmark.campus === 'boai';
      gradient.addColorStop(0, boai ? '#fff2d9' : '#e2efce');
      gradient.addColorStop(1, boai ? '#e7c4a5' : '#a5c7a8');
      context.fillStyle = tile.focused ? gradient : '#c5d3c4'; context.fill();
      context.strokeStyle = '#fff9ee'; context.lineWidth = 2; context.stroke();
      polygon(context, tile.x, tile.y, 75);
      context.strokeStyle = boai ? '#a868482d' : '#386e562e';
      context.lineWidth = 1.6; context.stroke();

      context.save();
      polygon(context, tile.x, tile.y, 85);
      context.clip();
      for (let dy = -65; dy <= 70; dy += 9) {
        for (let dx = -75; dx <= 70; dx += 11) {
          const shade = Math.sin(dx * .53 + dy * .35 + tile.x);
          context.fillStyle = shade > .35 ? '#fff8dd70' : boai ? '#995f4421' : '#4e786322';
          context.fillRect(tile.x + dx + (dy % 2) * 5, tile.y + dy, shade > .35 ? 3 : 2, 1.5);
        }
      }
      context.restore();
    }
    for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) {
      const a = tiles[i], b = tiles[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) > 162) continue;
      context.beginPath();
      context.moveTo(a.x + (b.x - a.x) * .31, a.y + (b.y - a.y) * .31);
      context.lineTo(b.x + (a.x - b.x) * .31, b.y + (a.y - b.y) * .31);
      context.strokeStyle = '#8c7462a8'; context.lineWidth = 15; context.stroke();
      context.strokeStyle = '#fff1d8'; context.lineWidth = 11; context.stroke();
      context.setLineDash([3, 5]); context.strokeStyle = '#9b7a6588'; context.lineWidth = 1.5; context.stroke();
      context.setLineDash([]);
    }

    const face = (color: string, vertices: [number, number][]) => {
      context.beginPath();
      vertices.forEach(([x, y], index) => index === 0 ? context.moveTo(x, y) : context.lineTo(x, y));
      context.closePath();
      context.fillStyle = color;
      context.fill();
    };

    // Oblique elevations give the map landmarks a facade, roof silhouette and cast shadow.
    const building = (x: number, y: number, width: number, height: number, roof: string, walls = '#f6e7cf', pitched = false) => {
      const left = x - width / 2, right = x + width / 2, top = y - height;
      const depth = Math.min(13, width * .28), skew = depth * .75;
      face('#4a625638', [[left, y], [right, y], [right + skew + 8, y - depth + 4], [left + skew + 8, y - depth + 4]]);
      face('#a49782', [[right, top], [right + skew, top - depth], [right + skew, y - depth], [right, y]]);
      face(walls, [[left, top], [right, top], [right, y], [left, y]]);
      face(roof, [[left - 2, top + 1], [right + 2, top + 1], [right + skew + 2, top - depth], [left + skew - 2, top - depth]]);
      if (pitched) {
        face(roof, [[left - 2, top + 1], [right + 2, top + 1], [right + skew * .5, top - depth - 6], [left + skew * .5, top - depth - 6]]);
        face('#693d32', [[right + 2, top + 1], [right + skew * .5, top - depth - 6], [right + skew + 2, top - depth]]);
      } else {
        face('#ffffff55', [[left + skew, top - depth + 2], [right + skew, top - depth + 2], [right + skew - 2, top - depth + 4], [left + skew - 2, top - depth + 4]]);
      }
      const columns = Math.max(2, Math.floor(width / 9));
      const floors = Math.max(1, Math.floor(height / 8));
      for (let row = 0; row < floors; row++) for (let col = 0; col < columns; col++) {
        const wx = left + (col + .52) * width / columns;
        const wy = top + row * 8 + 4;
        context.fillStyle = '#456379';
        context.fillRect(wx - 2, wy, 4, 4);
        context.fillStyle = '#fff2ce';
        context.fillRect(wx - 2.5, wy + 4, 5, 1);
      }
    };

    const ring = (x: number, y: number, rx: number, ry: number, color: string) => {
      context.beginPath();
      context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      context.fillStyle = color; context.fill();
    };

    for (const { x, y, landmark, focused } of tiles) {
      context.globalAlpha = focused ? 1 : .42;
      const garden = landmark.campus === 'boai' ? '#88a784' : '#77a17b';
      for (const direction of [-1, 1]) {
        const px = x + direction * 47, py = y + 19 + direction * 6;
        ring(px, py, 11, 5.5, '#aa8d6b');
        ring(px - 1, py - 2, 9, 4, '#efe2bb');
        ring(px - 1, py - 3, 7, 3, garden);
        context.fillStyle = '#705649'; context.fillRect(px - 6, py + 8, 12, 2.5);
        context.fillStyle = '#eac786'; context.fillRect(px - 6, py + 7, 12, 1.5);
      }
      context.beginPath();
      context.moveTo(x - 35, y + 42);
      context.quadraticCurveTo(x, y + 58, x + 37, y + 45);
      context.strokeStyle = '#a4876766'; context.lineWidth = 10; context.stroke();
      context.strokeStyle = '#fff1d7'; context.lineWidth = 7; context.stroke();
      context.setLineDash([2, 4]);
      context.strokeStyle = '#9d795a99'; context.lineWidth = 1; context.stroke();
      context.setLineDash([]);
      switch (landmark.style) {
        case 'hex-academic-gate': {
          building(x - 15, y - 16, 63, 21, '#6e9eb2');
          building(x + 31, y - 13, 15, 37, '#003b8e', '#b1c8cd');
          ring(x + 31, y - 43, 3.5, 3.5, '#fff7e5');
          building(x - 27, y + 40, 24, 9, '#964e42', '#bf7964');
          face('#003b8e', [[x - 42, y + 27], [x - 29, y + 27], [x - 29, y + 42], [x - 42, y + 42]]);
          break;
        }
        case 'hex-safety-harbor': {
          building(x + 25, y - 14, 31, 14, '#b48663');
          ring(x - 26, y - 15, 10, 4, '#aa9677');
          context.fillStyle = '#fbefdb'; context.fillRect(x - 32, y - 48, 12, 33);
          context.fillStyle = '#b95d4a'; context.fillRect(x - 32, y - 36, 12, 7);
          context.fillStyle = '#ffd780'; context.fillRect(x - 32, y - 48, 12, 6);
          face('#a84539', [[x - 36, y - 48], [x - 26, y - 61], [x - 16, y - 48]]);
          ring(x - 26, y - 48, 9, 2, '#9c4136');
          break;
        }
        case 'hex-library': {
          building(x - 17, y - 14, 52, 25, '#80a4b6');
          building(x + 29, y - 10, 22, 15, '#4d819c');
          face('#003b8e', [[x - 40, y + 29], [x - 21, y + 32], [x - 6, y + 27], [x - 7, y + 37], [x - 22, y + 43], [x - 41, y + 39]]);
          face('#fff9e5', [[x - 39, y + 28], [x - 23, y + 30], [x - 8, y + 26], [x - 9, y + 35], [x - 23, y + 39], [x - 39, y + 35]]);
          break;
        }
        case 'hex-gen-ed': {
          ring(x - 13, y - 29, 37, 19, '#cba986');
          ring(x - 13, y - 31, 31, 15, '#f1deaf');
          ring(x - 13, y - 33, 24, 11, '#b5c88e');
          building(x + 28, y - 18, 19, 25, '#829c81');
          break;
        }
        case 'hex-teacher-ed': {
          building(x - 10, y - 12, 63, 24, '#a44c3e', '#c77f62', true);
          building(x + 33, y - 9, 15, 12, '#b16a53', '#e6a982', true);
          ring(x + 33, y + 36, 11, 6, '#c0a185');
          face('#d8ac55', [[x + 33, y + 16], [x + 40, y + 29], [x + 33, y + 35], [x + 26, y + 29]]);
          break;
        }
        case 'hex-counseling': {
          building(x - 24, y - 14, 33, 20, '#b77552', '#f0d4aa', true);
          context.fillStyle = '#315675'; context.fillRect(x + 19, y - 43, 29, 19);
          context.fillStyle = '#fff1cb'; context.fillRect(x + 21, y - 41, 25, 14);
          context.fillStyle = '#315675'; context.fillRect(x + 21, y - 24, 2, 7); context.fillRect(x + 44, y - 24, 2, 7);
          for (let row = 0; row < 3; row++) {
            context.fillStyle = '#9f765a'; context.fillRect(x + 24, y - 14 + row * 7, 20, 3);
          }
          ring(x - 29, y + 40, 15, 9, '#b08463');
          ring(x - 29, y + 37, 13, 7, '#dfbe94');
          ring(x - 29, y + 32, 3.5, 4.5, '#d2a44e');
          break;
        }
        case 'hex-transit-hub': {
          building(x - 6, y - 13, 65, 14, '#476e84');
          context.fillStyle = '#60747a'; context.fillRect(x - 50, y - 38, 103, 2); context.fillRect(x - 50, y - 32, 103, 2);
          context.fillStyle = '#fff4d8'; context.fillRect(x + 15, y - 41, 30, 10);
          context.fillStyle = '#c57b60'; context.fillRect(x + 15, y - 35, 30, 4);
          ring(x + 35, y + 41, 8, 4, '#ad803c');
          context.fillStyle = '#cea449'; context.fillRect(x + 30, y + 21, 10, 19);
          ring(x + 35, y + 22, 7, 4, '#e1ba58');
          context.fillStyle = '#65502e'; context.fillRect(x + 32, y + 27, 6, 1.5);
          break;
        }
        case 'hex-clubs-fair': {
          building(x - 5, y - 13, 53, 15, '#99bbc9');
          ring(x - 1, y - 32, 21, 10, '#a4cbd6');
          for (let i = 0; i < 4; i++) {
            const tx = x - 31 + i * 18, ty = y + 39 - (i % 2) * 4;
            const color = ['#c46855', '#e5b050', '#5a8ea8', '#9a769a'][i];
            context.fillStyle = '#f5e4c1'; context.fillRect(tx - 6, ty - 3, 12, 7);
            face(color, [[tx - 8, ty - 3], [tx, ty - 13], [tx + 8, ty - 3]]);
          }
          break;
        }
        case 'hex-sports-park': {
          context.beginPath(); context.roundRect(x - 57, y + 7, 34, 48, 16);
          context.fillStyle = '#b96451'; context.fill();
          for (let stripe = 1; stripe <= 3; stripe++) {
            context.beginPath(); context.roundRect(x - 57 + stripe * 3, y + 7 + stripe * 3, 34 - stripe * 6, 48 - stripe * 6, 13 - stripe * 2);
            context.strokeStyle = '#ffebd0'; context.lineWidth = .8; context.stroke();
          }
          context.fillStyle = '#83a777'; context.fill();
          building(x + 12, y - 15, 45, 19, '#64aebc', '#e0a98d');
          context.beginPath(); context.ellipse(x + 12, y - 33, 22, 12, 0, Math.PI, Math.PI * 2);
          context.fillStyle = '#6bb7c4'; context.fill();
          break;
        }
        case 'hex-it-security': {
          building(x - 16, y - 13, 46, 29, '#5d8fa9', '#e7ede4');
          building(x + 30, y - 14, 18, 17, '#7396a9');
          context.fillStyle = '#517586'; context.fillRect(x + 44, y - 49, 2, 31);
          for (let radius = 4; radius <= 11; radius += 3.5) {
            context.beginPath(); context.arc(x + 45, y - 48, radius, Math.PI * 1.24, Math.PI * 1.76);
            context.strokeStyle = '#2f7296'; context.lineWidth = 1.4; context.stroke();
          }
          ring(x + 31, y + 37, 21, 10, '#659979');
          ring(x + 34, y + 34, 12, 6, '#91b980');
          ring(x + 40, y + 33, 2, 2, '#f6eedc');
          break;
        }
      }
      context.globalAlpha = 1;
    }

    // Small boats at the margins echo the bay without competing with the land markers.
    for (const [x, y, angle] of [[79, 375, -.3], [829, 260, .18], [344, 37, .2], [707, 426, -.15]]) {
      context.save(); context.translate(x, y); context.rotate(angle);
      context.beginPath();
      context.moveTo(-11, 4); context.quadraticCurveTo(-24, 9, -42, 5);
      context.moveTo(-8, 7); context.quadraticCurveTo(-21, 14, -39, 12);
      context.strokeStyle = '#ecfff1bd'; context.lineWidth = 1.5; context.stroke();
      ring(1, 4, 14, 4, '#d9f4e9a0');
      face('#a85d4b', [[-10, 0], [10, 0], [5, 5], [-7, 5]]);
      face('#fff2cd', [[0, -17], [0, -1], [-8, -1]]);
      face('#fbfbef', [[2, -14], [8, -1], [2, -1]]);
      context.restore();
    }

    // Shore plantings and small paving patterns give each plinth a readable sense of scale.
    for (const { x, y, landmark } of tiles) {
      const seed = Number(landmark.mapIndex);
      for (let i = 0; i < 9; i++) {
        const angle = i * .86 + seed * 1.7;
        const px = x + Math.cos(angle) * 61, py = y + Math.sin(angle) * 61;
        context.beginPath(); context.ellipse(px + 2, py + 4, 7, 4, 0, 0, Math.PI * 2);
        context.fillStyle = '#375f552e'; context.fill();
        polygon(context, px, py, 5 + (i % 3), 7);
        context.fillStyle = ['#689475', '#89a878', '#a4b98e'][i % 3]; context.fill();
      }
      for (const dx of [-.95, .95]) {
        context.fillStyle = '#faf2dd9c';
        for (let j = 0; j < 3; j++) context.fillRect(x + dx * 33 - 5, y - 23 + j * 7, 10, 3);
      }
    }
  }, [landmarks, campus]);
  return <canvas ref={ref} width={MAP_WIDTH} height={MAP_HEIGHT} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
