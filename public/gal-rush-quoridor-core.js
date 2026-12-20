(() => {
  'use strict';
  const SIZE = 9;
  const DIRECTIONS = Object.freeze([[0,-1],[1,0],[0,1],[-1,0]]);
  const key = (x,y) => x + ',' + y;
  const inside = (x,y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;

  function edgeBlocked(a,b,walls) {
    const dx=b.x-a.x,dy=b.y-a.y;
    if (Math.abs(dx)+Math.abs(dy)!==1) return true;
    for (const w of walls) {
      if (dy !== 0 && w.o === 'h' && w.y === Math.min(a.y,b.y) && (w.x === a.x || w.x + 1 === a.x)) return true;
      if (dx !== 0 && w.o === 'v' && w.x === Math.min(a.x,b.x) && (w.y === a.y || w.y + 1 === a.y)) return true;
    }
    return false;
  }

  function distanceFrom(start,goalRow,walls) {
    const queue=[{x:start.x,y:start.y,d:0}],seen=new Set([key(start.x,start.y)]);
    for(let i=0;i<queue.length;i++) {
      const p=queue[i];
      if(p.y===goalRow)return p.d;
      for(const [dx,dy] of DIRECTIONS) {
        const n={x:p.x+dx,y:p.y+dy};
        if(!inside(n.x,n.y)||edgeBlocked(p,n,walls)||seen.has(key(n.x,n.y)))continue;
        seen.add(key(n.x,n.y));queue.push({x:n.x,y:n.y,d:p.d+1});
      }
    }
    return Infinity;
  }

  function legalMoves(players,walls,index) {
    const me=players[index],other=players[1-index],out=[];
    for(const [dx,dy] of DIRECTIONS) {
      const next={x:me.x+dx,y:me.y+dy};
      if(!inside(next.x,next.y)||edgeBlocked(me,next,walls))continue;
      if(next.x!==other.x||next.y!==other.y){out.push(next);continue;}
      const jump={x:other.x+dx,y:other.y+dy};
      if(inside(jump.x,jump.y)&&!edgeBlocked(other,jump,walls)){out.push(jump);continue;}
      const sides=dx===0?[[1,0],[-1,0]]:[[0,1],[0,-1]];
      for(const [sx,sy] of sides) {
        const diagonal={x:other.x+sx,y:other.y+sy};
        if(inside(diagonal.x,diagonal.y)&&!edgeBlocked(other,diagonal,walls))out.push(diagonal);
      }
    }
    return out.filter((p,i,all)=>all.findIndex(v=>v.x===p.x&&v.y===p.y)===i);
  }

  function canPlaceWall(players,walls,x,y,o) {
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>7||y>7||!['h','v'].includes(o))return false;
    // Each wall occupies two board edges. Reject both a full crossing and a partial overlap.
    const segments = (wall) => wall.o === 'h'
      ? ['v:'+wall.x+','+wall.y, 'v:'+(wall.x+1)+','+wall.y]
      : ['h:'+wall.x+','+wall.y, 'h:'+wall.x+','+(wall.y+1)];
    const wanted = new Set(segments({x,y,o}));
    if(walls.some(w => (w.x===x && w.y===y) || segments(w).some(segment => wanted.has(segment))))return false;
    const candidate=walls.concat([{x,y,o}]);
    return distanceFrom(players[0],0,candidate)!==Infinity && distanceFrom(players[1],8,candidate)!==Infinity;
  }

  function inspectBoard(players,walls) {
    return {
      playerOneDistance:distanceFrom(players[0],0,walls),
      playerTwoDistance:distanceFrom(players[1],8,walls),
      playerOneMoves:legalMoves(players,walls,0),
      playerTwoMoves:legalMoves(players,walls,1)
    };
  }

  const api=Object.freeze({SIZE,edgeBlocked,distanceFrom,legalMoves,canPlaceWall,inspectBoard});
  const host=typeof window!=='undefined'?window:globalThis;
  host.GALRUSH_QUORIDOR=api;
})();
