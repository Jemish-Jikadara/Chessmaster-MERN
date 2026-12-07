import { useCallback, useEffect, useRef, useState } from 'react';
import { Chess } from '../lib/chessjs';
import { getSocket } from '../lib/socket';
import api from '../api/axios';

function formatTime(seconds) {
  const s = Math.max(0, seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function useOnlineGame({ user } = {}) {
  const gameRef = useRef(new Chess());
  const socketRef = useRef(null);
  const savedRef = useRef({
    roomId: sessionStorage.getItem('onlineRoomId'),
    playerColor: sessionStorage.getItem('onlineColor'),
    opponent: JSON.parse(sessionStorage.getItem('onlineOpponent') || '{}'),
    timeControl: JSON.parse(sessionStorage.getItem('onlineTimeControl') || '{}'),
  });

  const [fen, setFen] = useState(gameRef.current.fen());
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  const [history, setHistory] = useState([]);
  const [whiteTime, setWhiteTime] = useState((savedRef.current.timeControl.minutes || 10) * 60);
  const [blackTime, setBlackTime] = useState((savedRef.current.timeControl.minutes || 10) * 60);
  const [gameOver, setGameOver] = useState(false);
  const [gameOverInfo, setGameOverInfo] = useState(null);
  const [drawOffered, setDrawOffered] = useState(false);
  const [canOfferDraw, setCanOfferDraw] = useState(false);
  const [showAbort, setShowAbort] = useState(true);
  const [disconnectMessage, setDisconnectMessage] = useState('');
  const [invalid, setInvalid] = useState(!savedRef.current.roomId || !savedRef.current.playerColor);
  const [promotionPending, setPromotionPending] = useState(null);

  const [premove, setPremove] = useState(null);
  const premoveRef = useRef(null);
  const gameOverRef = useRef(false);
  const savedGameRef = useRef(false);
  const disconnectTimerRef = useRef(null);
  const drawOfferMoveCountRef = useRef(-99);

  const { roomId, playerColor, opponent, timeControl } = savedRef.current;

  useEffect(() => { savedGameRef.current = false; }, [roomId]);
  useEffect(() => { gameOverRef.current = gameOver; }, [gameOver]);

  const refresh = useCallback(() => {
    setFen(gameRef.current.fen());
    setHistory(gameRef.current.history({ verbose: true }));
  }, []);

  const saveOnlineGame = useCallback(async (reason) => {
    if (playerColor !== 'w' || savedGameRef.current) return;
    savedGameRef.current = true;
    const moveHistory = gameRef.current.history();
    if (moveHistory.length === 0) return;
    const myName = user?.username || 'Player';
    const opponentName = opponent.username || 'Opponent';
    let winner = 'draw';
    switch (reason) {
      case 'checkmate': case 'timeout': winner = gameRef.current.turn() === 'w' ? 'black' : 'white'; break;
      case 'resign': winner = playerColor === 'w' ? 'black' : 'white'; break;
      case 'opponent_resigned': winner = playerColor === 'w' ? 'white' : 'black'; break;
      case 'disconnect': winner = playerColor === 'w' ? 'white' : 'black'; break;
      default: winner = 'draw';
    }
    try {
      await api.post('/api/games', {
        whiteUser: playerColor === 'w' ? user?.id : opponent.id,
        blackUser: playerColor === 'b' ? user?.id : opponent.id,
        gameId: roomId,
        whitePlayer: myName, blackPlayer: opponentName,
        winner, playerColor,
        timeMode: timeControl.mode,
        timeControl: `${timeControl.minutes}+${timeControl.increment}`,
        increment: timeControl.increment,
        totalMoves: moveHistory.length, moves: moveHistory,
      });
    } catch (err) { console.error('Failed to save online game:', err); }
  }, [playerColor, opponent, roomId, timeControl, user]);

  const finish = useCallback((title, message, reason = 'draw') => {
    setGameOver(true); setGameOverInfo({ title, message });
    if (disconnectTimerRef.current) clearInterval(disconnectTimerRef.current);
    saveOnlineGame(reason);
  }, [saveOnlineGame]);

  const checkGameOver = useCallback(() => {
    const g = gameRef.current;
    if (g.in_checkmate()) { finish('Checkmate', `${g.turn() === 'w' ? 'Black' : 'White'} wins by checkmate.`, 'checkmate'); return true; }
    if (g.in_draw()) { finish('Draw', 'The game ended in a draw.', 'draw'); return true; }
    return false;
  }, [finish]);

  const afterMove = useCallback((move) => {
    setLastMove({ from: move.from, to: move.to });
    setSelectedSquare(null);
    setLegalMoves([]);
    refresh();
    if (gameRef.current.history().length >= 2) setShowAbort(false);
    if (gameRef.current.history().length >= 30) setCanOfferDraw(true);
    checkGameOver();
  }, [refresh, checkGameOver]);

  useEffect(() => {
    if (invalid) return undefined;
    const socket = getSocket();
    socketRef.current = socket;
    socket.emit('joinOnlineRoom', { roomId });

    const onOpponentMove = (moveData) => {
      const move = gameRef.current.move(moveData);
      if (!move) return;
      
      // 1. Opponent move apply karo
      afterMove(move);

      // 2. Check Premove
      if (premoveRef.current && gameRef.current.turn() === playerColor) {
        const g = gameRef.current;
        const moves = g.moves({ square: premoveRef.current.from, verbose: true });
        const isValid = moves.some(m => m.to === premoveRef.current.to);

        if (isValid) {
          const pMove = g.move({ from: premoveRef.current.from, to: premoveRef.current.to });
          if (pMove) {
            afterMove(pMove);
            socketRef.current?.emit('onlineMove', { roomId, move: { from: pMove.from, to: pMove.to } });
          }
        }
        setPremove(null); 
        premoveRef.current = null;
      }
    };

    const onOnlineGameState = (data) => {
      gameRef.current = new Chess();
      if (Array.isArray(data.moves)) data.moves.forEach((m) => gameRef.current.move(m));
      setWhiteTime(Math.max(0, data.whiteTime));
      setBlackTime(Math.max(0, data.blackTime));
      refresh();
      const restoredHistory = gameRef.current.history({ verbose: true });
      if (restoredHistory.length > 0) {
        const last = restoredHistory[restoredHistory.length - 1];
        setLastMove({ from: last.from, to: last.to });
      } else { setLastMove(null); }
      setPremove(null); 
      premoveRef.current = null;
      setSelectedSquare(null);
      setLegalMoves([]);
    };

    const onTimerUpdate = (data) => { setWhiteTime(Math.max(0, data.whiteTime)); setBlackTime(Math.max(0, data.blackTime)); };
    const onTimeOut = ({ winner }) => { finish('Time Out', `${winner.charAt(0).toUpperCase() + winner.slice(1)} wins on time!`, 'timeout'); };
    const onOpponentDisconnected = () => {
      if (gameOverRef.current) return;
      let sec = 30;
      setDisconnectMessage(`Disconnected — auto-win in ${sec}s`);
      disconnectTimerRef.current = setInterval(() => {
        sec -= 1; setDisconnectMessage(`Disconnected — auto-win in ${sec}s`);
        if (sec <= 0) { clearInterval(disconnectTimerRef.current); finish('Opponent Disconnected', 'You win!', 'disconnect'); }
      }, 1000);
    };
    const onOpponentReconnected = () => { if (disconnectTimerRef.current) clearInterval(disconnectTimerRef.current); setDisconnectMessage(''); };
    const onDrawOffered = () => setDrawOffered(true);
    const onDrawDeclined = () => { drawOfferMoveCountRef.current = gameRef.current.history().length; setCanOfferDraw(false); };
    const onDrawAccepted = () => finish('Draw', 'Both agreed to draw.', 'draw');
    const onOpponentResigned = () => finish('Opponent Resigned', 'You win!', 'opponent_resigned');
    const onGameAborted = () => finish('Game Aborted', 'Game was aborted.');
    const onFirstMoveTimeout = () => finish('Game Aborted', 'No moves in time.');

    socket.on('opponentMove', onOpponentMove);
    socket.on('timerUpdate', onTimerUpdate);
    socket.on('onlineGameState', onOnlineGameState);
    socket.on('timeOut', onTimeOut);
    socket.on('opponentDisconnected', onOpponentDisconnected);
    socket.on('opponentReconnected', onOpponentReconnected);
    socket.on('drawOffered', onDrawOffered);
    socket.on('drawDeclined', onDrawDeclined);
    socket.on('drawAccepted', onDrawAccepted);
    socket.on('opponentResigned', onOpponentResigned);
    socket.on('gameAborted', onGameAborted);
    socket.on('firstMoveTimeout', onFirstMoveTimeout);

    return () => {
      socket.off('opponentMove', onOpponentMove);
      socket.off('onlineGameState', onOnlineGameState);
      socket.off('timerUpdate', onTimerUpdate);
      socket.off('timeOut', onTimeOut);
      socket.off('opponentDisconnected', onOpponentDisconnected);
      socket.off('opponentReconnected', onOpponentReconnected);
      socket.off('drawOffered', onDrawOffered);
      socket.off('drawDeclined', onDrawDeclined);
      socket.off('drawAccepted', onDrawAccepted);
      socket.off('opponentResigned', onOpponentResigned);
      socket.off('gameAborted', onGameAborted);
      socket.off('firstMoveTimeout', onFirstMoveTimeout);
      if (disconnectTimerRef.current) clearInterval(disconnectTimerRef.current);
    };
  }, [invalid, roomId, afterMove, finish, playerColor, refresh]);

  const makeMove = useCallback((from, to) => {
    if (gameOverRef.current) return null;
    const g = gameRef.current;
    const moves = g.moves({ square: from, verbose: true });
    if (moves.some((m) => m.to === to && m.promotion)) {
      setPromotionPending({ from, to });
      return null;
    }
    const move = g.move({ from, to });
    if (move) {
      afterMove(move);
      socketRef.current?.emit('onlineMove', { roomId, move: { from: move.from, to: move.to } });
    }
    return move;
  }, [roomId, afterMove]);

  const completePromotion = useCallback((piece) => {
    if (!promotionPending) return;
    const { from, to } = promotionPending;
    const move = gameRef.current.move({ from, to, promotion: piece });
    setPromotionPending(null);
    if (move) {
      afterMove(move);
      socketRef.current?.emit('onlineMove', { roomId, move: { from: move.from, to: move.to, promotion: piece } });
    }
  }, [promotionPending, roomId, afterMove]);

  const cancelPromotion = useCallback(() => {
    setPromotionPending(null);
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const handleSquareClick = useCallback((squareName) => {
    if (gameOverRef.current || gameRef.current.game_over()) return;
    const g = gameRef.current;
    const piece = g.get(squareName);

    if (g.turn() !== playerColor) {
      if (selectedSquare) {
        const selectedPiece = g.get(selectedSquare);
        if (selectedPiece && selectedPiece.color === playerColor) {
          const dummy = new Chess();
          const fenParts = g.fen().split(' ');
          fenParts[1] = playerColor; 
          dummy.load(fenParts.join(' '));
          const legalMovesForPiece = dummy.moves({ square: selectedSquare, verbose: true });
          
          if (legalMovesForPiece.some(m => m.to === squareName)) {
            setPremove({ from: selectedSquare, to: squareName });
            premoveRef.current = { from: selectedSquare, to: squareName };
            setSelectedSquare(null);
            setLegalMoves([]);
          } else {
            setSelectedSquare(null);
            setLegalMoves([]);
          }
        }
      } else if (piece && piece.color === playerColor) {
        setSelectedSquare(squareName);
        setPremove(null);
        premoveRef.current = null;
        
        const dummy = new Chess();
        const fenParts = g.fen().split(' ');
        fenParts[1] = playerColor; 
        dummy.load(fenParts.join(' '));
        setLegalMoves(dummy.moves({ square: squareName, verbose: true }));
      }
      return;
    }

    if (!selectedSquare) {
      if (!piece || piece.color !== playerColor) return;
      setSelectedSquare(squareName);
      setLegalMoves(g.moves({ square: squareName, verbose: true }));
      return;
    }

    const move = makeMove(selectedSquare, squareName);
    if (move) return;
    
    if (promotionPending) {
      setSelectedSquare(null);
      setLegalMoves([]);
      return;
    }

    if (piece && piece.color === playerColor) {
      setSelectedSquare(squareName);
      setLegalMoves(g.moves({ square: squareName, verbose: true }));
      return;
    }

    setSelectedSquare(null);
    setLegalMoves([]);
  }, [selectedSquare, playerColor, makeMove, promotionPending]);

  const handleDragStart = useCallback((event, squareName, piece) => {
    if (gameOverRef.current || gameRef.current.turn() !== playerColor || !piece || piece.color !== playerColor) {
      event.preventDefault();
      return;
    }
    setSelectedSquare(squareName);
    setLegalMoves(gameRef.current.moves({ square: squareName, verbose: true }));
    event.dataTransfer.setData('text/plain', squareName);
    event.dataTransfer.effectAllowed = 'move';
  }, [playerColor]);

  const handleDrop = useCallback((event, targetSquare) => {
    event.preventDefault();
    if (gameOverRef.current || !selectedSquare) return;
    const move = makeMove(selectedSquare, targetSquare);
    if (!move && !promotionPending) {
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  }, [selectedSquare, makeMove, promotionPending]);

  const resign = useCallback(() => { socketRef.current?.emit('resign', { roomId }); finish('You Resigned', 'You resigned.', 'resign'); }, [roomId, finish]);
  const offerDraw = useCallback(() => { if (!canOfferDraw) return; setCanOfferDraw(false); socketRef.current?.emit('offerDraw', { roomId }); }, [roomId, canOfferDraw]);
  const acceptDraw = useCallback(() => { setDrawOffered(false); socketRef.current?.emit('acceptDraw', { roomId }); finish('Draw', 'Both agreed to draw.', 'draw'); }, [roomId, finish]);
  const declineDraw = useCallback(() => { setDrawOffered(false); socketRef.current?.emit('declineDraw', { roomId }); }, [roomId]);
  const abort = useCallback(() => { socketRef.current?.emit('abortGame', { roomId }); finish('Game Aborted', 'Game was aborted.'); }, [roomId, finish]);

  const getDisplayBoard = () => {
    const g = gameRef.current;
    if (!premoveRef.current) return g.board();
    try {
      const dummy = new Chess();
      const fenParts = g.fen().split(' ');
      fenParts[1] = playerColor; 
      dummy.load(fenParts.join(' '));
      const moveResult = dummy.move({ from: premoveRef.current.from, to: premoveRef.current.to, promotion: 'q' });
      if (!moveResult) return g.board(); 
      return dummy.board();
    } catch (err) {
      return g.board();
    }
  };

  const status = (() => {
    const g = gameRef.current;
    if (g.in_checkmate()) return { text: 'Checkmate', type: 'over' };
    if (g.in_check()) return { text: 'Check!', type: 'check' };
    if (g.in_draw()) return { text: 'Draw', type: 'over' };
    return { text: 'Active', type: 'active' };
  })();

  return {
    invalid, roomId, playerColor, opponent, timeControl, fen,
    board: getDisplayBoard(),
    displayBoard: getDisplayBoard(),
    turn: gameRef.current.turn(), selectedSquare, legalMoves, lastMove, history,
    whiteTime, blackTime, formatTime, gameOver, gameOverInfo, drawOffered, canOfferDraw,
    showAbort, disconnectMessage, status, handleSquareClick, handleDragStart, handleDrop,
    premove, promotionPending, completePromotion, cancelPromotion, resign, offerDraw, acceptDraw, declineDraw, abort,
  };
}