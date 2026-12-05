import { useCallback, useMemo, useRef, useState } from 'react';
import { CellState } from '../../typings/pages/TicTacNoePage';
import { SimpleHelpPopup } from '../../components/HelpPopup/SimpleHelpPopup';
import { PageTitle } from '../../components/PageTitle';
import { Circle, X } from 'lucide-react';
import clsx from 'clsx';
import { getBotMove, getWinningLineCoordinates, hasWon, LEGAL_CELLS } from '../../utils/TicTacNoe';

export const TicTacNoePage = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [won, setWon] = useState<CellState>(CellState.EMPTY);
  const [isShowResult, setIsShowResult] = useState(false);
  const [grid, setGrid] = useState<CellState[]>(Array.from({ length: 25 }, () => CellState.EMPTY));
  const [winningLine, setWinningLine] = useState<number[]>([]);

  const isBotThinking = useRef(false);

  const handleInitialiseGame = () => {
    setGrid(Array.from({ length: 25 }, () => CellState.EMPTY));
    setWon(CellState.EMPTY);
    setIsPlaying(true);
    isBotThinking.current = false;
    setIsShowResult(false);
  };

  const handleWon = () => {
    setTimeout(() => {
      setIsShowResult(true);
    }, 2000);
  };

  const handleCompThink = useCallback(() => {
    if (isBotThinking.current) return;
    isBotThinking.current = true;

    setGrid((currentGrid) => {
      const nextMove = getBotMove(currentGrid);
      if (nextMove && nextMove < currentGrid.length) {
        const nextGrid = [...currentGrid];
        nextGrid[nextMove] = CellState.COMP;

        const winLine = hasWon(nextGrid, CellState.COMP);
        if (winLine && winLine.length === 1) {
          setWinningLine(winLine[0]);
          setWon(CellState.COMP);
          setIsPlaying(false);
          handleWon();
        }

        return nextGrid;
      } else {
        return currentGrid;
      }
    });
  }, []);

  const handleUserClick = useCallback(
    (index: number) => {
      const nextGrid = [...grid];
      nextGrid[index] = CellState.USER;

      setGrid(nextGrid);

      const winLine = hasWon(nextGrid, CellState.USER);
      console.log(winLine);
      if (winLine && winLine.length === 1) {
        setWinningLine(winLine[0]);
        setWon(CellState.USER);
        setIsPlaying(false);
        handleWon();
        return;
      }
      handleCompThink();
      isBotThinking.current = false;
    },
    [grid, handleCompThink]
  );

  const winLine = useMemo(() => {
    if (!winningLine) return;
    const { start, end } = getWinningLineCoordinates(winningLine);

    // const gradient = (end.y - start.y) / (end.x - start.x);
    const deg = Math.atan2(end.y - start.y, end.x - start.x);
    const extension = 8;

    const extendedStart = {
      x: start.x - extension * Math.cos(deg),
      y: start.y - extension * Math.sin(deg),
    };

    const extendedEnd = {
      x: end.x + extension * Math.cos(deg),
      y: end.y + extension * Math.sin(deg),
    };

    console.log(start, end, extendedStart, extendedEnd);
    return (
      <svg
        className='pointer-events-none absolute inset-0 h-full w-full'
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <line
          x1={`${extendedStart.x}%`}
          y1={`${extendedStart.y}%`}
          x2={`${extendedEnd.x}%`}
          y2={`${extendedEnd.y}%`}
          className={clsx('stroke-2 md:stroke-4', {
            'stroke-mint': won === CellState.USER,
            'stroke-rose': won === CellState.COMP,
          })}
        />
      </svg>
    );
  }, [winningLine, won]);

  const content = useMemo(() => {
    return (
      <div className='flex flex-1 items-center justify-center min-h-0 min-w-0'>
        <div className='aspect-square grid grid-cols-5 grid-rows-5 w-[min(80cqw,80cqh)] h-[min(80cqw,80cqh)] relative'>
          {grid.map((state, index) => (
            <div
              key={index}
              className={clsx('border-ink transition-all flex items-center justify-center', {
                'border-t-2 border-b-2': index >= 11 && index <= 13,
                'border-l-2 border-r-2': index === 7 || index === 12 || index === 17,
                'cursor-pointer hover:shadow-soft hover:bg-soft':
                  state === CellState.EMPTY && LEGAL_CELLS.includes(index) && isPlaying,
                'cursor-pointer-none': !isPlaying,
              })}
              onClick={() => {
                if (!LEGAL_CELLS.includes(index) || !isPlaying || grid[index] !== CellState.EMPTY)
                  return;
                handleUserClick(index);
              }}
            >
              {state === CellState.USER ? (
                <Circle className='md:size-16 size-8 text-mint' />
              ) : state === CellState.COMP ? (
                <X className='md:size-16 size-8 text-rose' />
              ) : null}
            </div>
          ))}
          {won && !isPlaying && winLine}
        </div>
        {isShowResult && (
          <div className='flex flex-col gap-4 items-center justify-center bg-panel p-4 absolute z-1 rounded-lg text-3xl w-60 md:w-80 text-center'>
            <span>{won === CellState.COMP ? 'You Lost!' : 'You Won!'}</span>
            <span className='text-base text-rose'>
              {won === CellState.COMP
                ? 'womp womp, better luck next time!'
                : 'oh you actually won? hmmms'}
            </span>
            <button
              className='transition-all text-2xl px-5 py-2 rounded-lg shadow-soft bg-white cursor-pointer hover:scale-105'
              onClick={handleInitialiseGame}
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    );
  }, [grid, handleUserClick, isPlaying, isShowResult, winLine, won]);

  return (
    <div className='flex flex-col gap-4 h-full'>
      <PageTitle
        title='Tic Tac Noe'
        help={
          <SimpleHelpPopup
            title='Tic Tac Noe'
            subtitle='You probably know how to play Tic Tac Toe right?'
            steps={[
              'Place your move.',
              'Let bot place their move.',
              'Repeat until one of yall wins.',
            ]}
          />
        }
      />
      {content}
    </div>
  );
};
