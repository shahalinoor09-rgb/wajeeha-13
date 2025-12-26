
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Move, Difficulty, GameResult, Round, Stats } from './types';
import { predictNextMove } from './services/geminiService';
import { MoveIcon } from './components/MoveIcon';

const App: React.FC = () => {
  const [history, setHistory] = useState<Round[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [userMove, setUserMove] = useState<Move | null>(null);
  const [aiMove, setAiMove] = useState<Move | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [roundResult, setRoundResult] = useState<GameResult | null>(null);
  const [aiCommentary, setAiCommentary] = useState<string>("");
  const [isThinking, setIsThinking] = useState(false);

  const stats: Stats = history.reduce((acc, round) => {
    acc.totalRounds++;
    if (round.result === GameResult.WIN) acc.wins++;
    else if (round.result === GameResult.LOSS) acc.losses++;
    else acc.draws++;
    return acc;
  }, { wins: 0, losses: 0, draws: 0, totalRounds: 0 });

  const determineWinner = (user: Move, ai: Move): GameResult => {
    if (user === ai) return GameResult.DRAW;
    if (
      (user === Move.ROCK && ai === Move.SCISSORS) ||
      (user === Move.PAPER && ai === Move.ROCK) ||
      (user === Move.SCISSORS && ai === Move.PAPER)
    ) {
      return GameResult.WIN;
    }
    return GameResult.LOSS;
  };

  const getAiMove = async (userHistory: Move[]): Promise<{ move: Move; commentary: string }> => {
    if (difficulty === Difficulty.MIND_READER) {
      setIsThinking(true);
      const prediction = await predictNextMove(userHistory);
      setIsThinking(false);
      return { move: prediction.prediction, commentary: prediction.commentary };
    }

    if (difficulty === Difficulty.TACTICAL && userHistory.length > 0) {
      // Tactical: Beats the most frequent move
      const counts = userHistory.reduce((acc, m) => {
        acc[m] = (acc[m] || 0) + 1;
        return acc;
      }, {} as Record<Move, number>);
      
      let mostFreq = Move.ROCK;
      let max = -1;
      for (const m of Object.values(Move)) {
        if ((counts[m] || 0) > max) {
          max = counts[m] || 0;
          mostFreq = m;
        }
      }
      
      const beatingMove = mostFreq === Move.ROCK ? Move.PAPER : mostFreq === Move.PAPER ? Move.SCISSORS : Move.ROCK;
      return { move: beatingMove, commentary: "I've analyzed your pattern. Resistance is futile." };
    }

    // Easy: Random
    const moves = [Move.ROCK, Move.PAPER, Move.SCISSORS];
    return { 
      move: moves[Math.floor(Math.random() * moves.length)], 
      commentary: "I'm just guessing! Let's see what happens." 
    };
  };

  const handleUserMove = async (selectedMove: Move) => {
    if (isShaking || isThinking) return;

    setUserMove(null);
    setAiMove(null);
    setRoundResult(null);
    setIsShaking(true);

    // Wait for the shake animation
    setTimeout(async () => {
      const { move: aiChoice, commentary } = await getAiMove(history.map(h => h.userMove));
      const result = determineWinner(selectedMove, aiChoice);

      setUserMove(selectedMove);
      setAiMove(aiChoice);
      setRoundResult(result);
      setIsShaking(false);
      setAiCommentary(commentary);

      const newRound: Round = {
        id: crypto.randomUUID(),
        userMove: selectedMove,
        aiMove: aiChoice,
        result: result,
        timestamp: Date.now(),
        commentary
      };

      setHistory(prev => [newRound, ...prev].slice(0, 50));
    }, 1200);
  };

  const resetGame = () => {
    setHistory([]);
    setUserMove(null);
    setAiMove(null);
    setRoundResult(null);
    setAiCommentary("");
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <header className="text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2">
          GEMINI RPS
        </h1>
        <p className="text-slate-400 font-medium">Can you outsmart the neural network?</p>
      </header>

      {/* Difficulty Selector */}
      <div className="flex justify-center gap-2 md:gap-4">
        {[Difficulty.EASY, Difficulty.TACTICAL, Difficulty.MIND_READER].map((d) => (
          <button
            key={d}
            onClick={() => setDifficulty(d)}
            className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold transition-all ${
              difficulty === d 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105' 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {d === Difficulty.MIND_READER ? '🧠 MIND READER' : d}
          </button>
        ))}
      </div>

      {/* Main Game Stage */}
      <main className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
        {difficulty === Difficulty.MIND_READER && (
          <div className="absolute top-0 right-0 p-4">
             <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                </span>
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Neural Link Active</span>
             </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-8 items-center justify-items-center py-10">
          {/* User Side */}
          <div className="flex flex-col items-center gap-4">
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">You</span>
            <div className={`w-32 h-32 md:w-48 md:h-48 rounded-2xl bg-slate-800 border-2 border-slate-700 flex items-center justify-center transition-transform duration-500 ${isShaking ? 'animate-bounce' : ''}`}>
              {isShaking ? (
                 <MoveIcon move={Move.ROCK} size={64} className="text-slate-600" />
              ) : (
                 <MoveIcon move={userMove} size={80} className="text-cyan-400" />
              )}
            </div>
          </div>

          {/* AI Side */}
          <div className="flex flex-col items-center gap-4">
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">AI Agent</span>
            <div className={`w-32 h-32 md:w-48 md:h-48 rounded-2xl bg-slate-800 border-2 border-slate-700 flex items-center justify-center transition-transform duration-500 ${isShaking ? 'animate-bounce' : ''}`}>
               {isShaking || isThinking ? (
                 <MoveIcon move={Move.ROCK} size={64} className="text-slate-600" />
               ) : (
                 <MoveIcon move={aiMove} size={80} className="text-pink-500" />
               )}
            </div>
          </div>
        </div>

        {/* Result Overlay */}
        <div className="h-20 flex flex-col items-center justify-center text-center mt-4">
          {roundResult && !isShaking && (
            <div className="animate-in fade-in zoom-in duration-300">
              <h2 className={`text-3xl md:text-5xl font-black italic uppercase ${
                roundResult === GameResult.WIN ? 'text-green-400' : 
                roundResult === GameResult.LOSS ? 'text-red-400' : 'text-slate-300'
              }`}>
                {roundResult === GameResult.WIN ? 'VICTORY!' : 
                 roundResult === GameResult.LOSS ? 'DEFEAT' : 'STALEMATE'}
              </h2>
              {aiCommentary && (
                <p className="text-slate-400 text-sm md:text-base mt-2 max-w-md mx-auto italic font-medium">
                  "{aiCommentary}"
                </p>
              )}
            </div>
          )}
          {isThinking && (
             <div className="text-cyan-400 font-bold animate-pulse flex items-center gap-2">
               Scanning your synapses...
             </div>
          )}
        </div>
      </main>

      {/* Controls */}
      <section className="flex justify-center gap-4 md:gap-8 sticky bottom-8 z-10">
        {[Move.ROCK, Move.PAPER, Move.SCISSORS].map((move) => (
          <button
            key={move}
            disabled={isShaking || isThinking}
            onClick={() => handleUserMove(move)}
            className="group flex flex-col items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-800 border-2 border-slate-700 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:border-blue-500 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] group-active:scale-95">
              <MoveIcon move={move} size={40} className="text-white group-hover:text-blue-400 transition-colors" />
            </div>
            <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-500 group-hover:text-blue-400 transition-colors">
              {move}
            </span>
          </button>
        ))}
      </section>

      {/* Scoreboard */}
      <section className="grid grid-cols-4 gap-4">
        {[
          { label: 'Wins', value: stats.wins, color: 'text-green-400' },
          { label: 'Losses', value: stats.losses, color: 'text-red-400' },
          { label: 'Draws', value: stats.draws, color: 'text-slate-400' },
          { label: 'Win Rate', value: stats.totalRounds ? `${Math.round((stats.wins / stats.totalRounds) * 100)}%` : '0%', color: 'text-blue-400' }
        ].map((item, idx) => (
          <div key={idx} className="bg-slate-900/50 border border-slate-800 p-3 rounded-2xl text-center">
            <div className={`text-xl md:text-2xl font-black ${item.color}`}>{item.value}</div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{item.label}</div>
          </div>
        ))}
      </section>

      {/* History */}
      {history.length > 0 && (
        <section className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-300">Recent Rounds</h3>
            <button 
              onClick={resetGame}
              className="text-[10px] font-bold text-slate-500 hover:text-red-400 uppercase tracking-widest flex items-center gap-1"
            >
              Reset Session
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {history.slice(0, 10).map((round) => (
              <div key={round.id} className="bg-slate-900/40 border border-slate-800/50 p-3 rounded-xl flex items-center justify-between animate-in slide-in-from-left duration-300">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                     <div className="p-1 rounded bg-slate-800"><MoveIcon move={round.userMove} size={20} className="text-cyan-400" /></div>
                     <span className="text-slate-500 font-bold text-xs">VS</span>
                     <div className="p-1 rounded bg-slate-800"><MoveIcon move={round.aiMove} size={20} className="text-pink-400" /></div>
                  </div>
                  <span className={`text-xs font-black uppercase ${
                    round.result === GameResult.WIN ? 'text-green-400' :
                    round.result === GameResult.LOSS ? 'text-red-400' : 'text-slate-400'
                  }`}>
                    {round.result}
                  </span>
                </div>
                <span className="text-[10px] text-slate-600 font-mono">
                  {new Date(round.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Info Footer */}
      <footer className="mt-auto pt-10 text-center border-t border-slate-800">
        <p className="text-slate-600 text-[10px] font-medium leading-relaxed uppercase tracking-[0.2em]">
          Powered by Gemini Intelligence • Built for Strategic Play
        </p>
      </footer>
    </div>
  );
};

export default App;
