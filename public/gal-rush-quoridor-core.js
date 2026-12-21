(() => {
  'use strict';
  const SIZE = 9;
  const DIRECTIONS = Object.freeze([[0,-1],[1,0],[0,1],[-1,0]]);
  const key = (x,y) => x + ',' + y;
  const inside = (x,y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < SIZE && y < SIZE;
  const goalRowFor = index => index === 0 ? 0 : SIZE - 1;

  function edgeBlocked(a,b,walls) {
    const dx=b.x-a.x,dy=b.y-a.y;
    if (Math.abs(dx)+Math.abs(dy)!==1) return true;
    for (const w of walls) {
      if (dy !== 0 && w.o === 'h' && w.y === Math.min(a.y,b.y) && (w.x === a.x || w.x + 1 === a.x)) return true;
      if (dx !== 0 && w.o === 'v' && w.x === Math.min(a.x,b.x) && (w.y === a.y || w.y + 1 === a.y)) return true;
    }
    return false;
  }

  function findShortestPath(start,goalRow,walls) {
    if (!start || !inside(start.x,start.y) || !Number.isInteger(goalRow) || goalRow<0 || goalRow>=SIZE || !Array.isArray(walls)) return [];
    const startKey=key(start.x,start.y);
    const queue=[{x:start.x,y:start.y}],previous=new Map([[startKey,null]]);
    let finish=null;
    for(let i=0;i<queue.length;i++) {
      const p=queue[i],pKey=key(p.x,p.y);
      if(p.y===goalRow){finish=pKey;break;}
      for(const [dx,dy] of DIRECTIONS) {
        const n={x:p.x+dx,y:p.y+dy},nKey=key(n.x,n.y);
        if(!inside(n.x,n.y)||edgeBlocked(p,n,walls)||previous.has(nKey))continue;
        previous.set(nKey,pKey);queue.push(n);
      }
    }
    if(finish===null)return [];
    const path=[];
    for(let cursor=finish;cursor!==null;cursor=previous.get(cursor)) {
      const [x,y]=cursor.split(',').map(Number);
      path.push({x,y});
    }
    return path.reverse();
  }

  function distanceFrom(start,goalRow,walls) {
    const path=findShortestPath(start,goalRow,walls);
    return path.length ? path.length-1 : Infinity;
  }

  function legalMoves(players,walls,index) {
    if(!Array.isArray(players)||players.length!==2||!Array.isArray(walls)||(index!==0&&index!==1))return [];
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
    if(!Array.isArray(players)||players.length!==2||!Array.isArray(walls))return false;
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>7||y>7||!['h','v'].includes(o))return false;
    const segments = wall => wall.o === 'h'
      ? ['v:'+wall.x+','+wall.y, 'v:'+(wall.x+1)+','+wall.y]
      : ['h:'+wall.x+','+wall.y, 'h:'+wall.x+','+(wall.y+1)];
    const wanted = new Set(segments({x,y,o}));
    if(walls.some(w => (w.x===x && w.y===y) || segments(w).some(segment => wanted.has(segment))))return false;
    const candidate=walls.concat([{x,y,o}]);
    return distanceFrom(players[0],0,candidate)!==Infinity && distanceFrom(players[1],8,candidate)!==Infinity;
  }

  function wallPlacementImpact(players,walls,x,y,o,index=0) {
    if(!Array.isArray(players)||players.length!==2||(index!==0&&index!==1)||!Array.isArray(walls))return null;
    if(!canPlaceWall(players,walls,x,y,o))return null;
    const other=1-index,ownGoal=goalRowFor(index),otherGoal=goalRowFor(other);
    const ownBefore=distanceFrom(players[index],ownGoal,walls);
    const opponentBefore=distanceFrom(players[other],otherGoal,walls);
    const candidate=walls.concat([{x,y,o}]);
    const ownAfter=distanceFrom(players[index],ownGoal,candidate);
    const opponentAfter=distanceFrom(players[other],otherGoal,candidate);
    if(!Number.isFinite(ownAfter)||!Number.isFinite(opponentAfter))return null;
    const ownDelay=ownAfter-ownBefore,opponentDelay=opponentAfter-opponentBefore;
    return {x,y,o,score:opponentDelay-ownDelay,ownDistance:ownAfter,opponentDistance:opponentAfter,ownDelay,opponentDelay};
  }

  function rankWallPlacements(players,walls,index=0,limit=12) {
    if(!Array.isArray(players)||players.length!==2||(index!==0&&index!==1)||!Array.isArray(walls))return [];
    const options=[];
    for(let y=0;y<8;y++)for(let x=0;x<8;x++)for(const o of ['h','v']) {
      const impact=wallPlacementImpact(players,walls,x,y,o,index);
      if(impact)options.push(impact);
    }
    options.sort((a,b)=>b.score-a.score||b.opponentDelay-a.opponentDelay||a.ownDistance-b.ownDistance||a.y-b.y||a.x-b.x||a.o.localeCompare(b.o));
    const take=Number.isFinite(Number(limit))?Math.max(0,Math.floor(Number(limit))):options.length;
    return options.slice(0,take);
  }

  function rankMoves(players,walls,index=0,limit=4) {
    if(!Array.isArray(players)||players.length!==2||(index!==0&&index!==1)||!Array.isArray(walls))return [];
    const goal=goalRowFor(index),before=distanceFrom(players[index],goal,walls);
    const ranked=legalMoves(players,walls,index).map(destination=>{
      const nextPlayers=players.map((p,i)=>i===index?{...p,x:destination.x,y:destination.y}:p);
      const distance=distanceFrom(destination,goal,walls);
      return {x:destination.x,y:destination.y,distance,progress:before-distance};
    });
    ranked.sort((a,b)=>b.progress-a.progress||a.distance-b.distance||Math.abs(a.x-4)-Math.abs(b.x-4)||a.x-b.x||a.y-b.y);
    const take=Number.isFinite(Number(limit))?Math.max(0,Math.floor(Number(limit))):ranked.length;
    return ranked.slice(0,take);
  }

  function inspectBoard(players,walls) {
    if(!Array.isArray(players)||players.length!==2||!Array.isArray(walls))return null;
    return {
      playerOneDistance:distanceFrom(players[0],0,walls),
      playerTwoDistance:distanceFrom(players[1],8,walls),
      playerOnePath:findShortestPath(players[0],0,walls),
      playerTwoPath:findShortestPath(players[1],8,walls),
      playerOneMoves:legalMoves(players,walls,0),
      playerTwoMoves:legalMoves(players,walls,1),
      playerOneWallOptions:rankWallPlacements(players,walls,0,5),
      playerTwoWallOptions:rankWallPlacements(players,walls,1,5)
    };
  }

  const api=Object.freeze({SIZE,edgeBlocked,findShortestPath,distanceFrom,legalMoves,canPlaceWall,wallPlacementImpact,rankWallPlacements,rankMoves,inspectBoard});
  const host=typeof window!=='undefined'?window:globalThis;
  host.GALRUSH_QUORIDOR=api;
})();
