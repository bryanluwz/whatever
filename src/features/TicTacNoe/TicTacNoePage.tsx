import { useCallback, useMemo, useRef, useState } from 'react';
import { CellState } from '../../typings/pages/TicTacNoePage';
import { SimpleHelpPopup } from '../../components/HelpPopup/SimpleHelpPopup';
import { PageTitle } from '../../components/PageTitle';
import { Circle, X } from 'lucide-react';
import clsx from 'clsx';
import { getBotMove } from '../../utils/TicTacNoe';

export const TicTacNoePage = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const isBotThinking = useRef(false);
  const [grid, setGrid] = useState<CellState[]>(Array.from({ length: 25 }, () => CellState.EMPTY));

  const initialiseGrid = () => {
    setGrid(Array.from({ length: 25 }, () => CellState.EMPTY));
  };

  const handleCompThink = useCallback(() => {
    if (isBotThinking.current) return;
    isBotThinking.current = true;

    setGrid((currentGrid) => {
      const nextMove = getBotMove(currentGrid);
      if (nextMove && nextMove < currentGrid.length) {
        const nextGrid = [...currentGrid];
        nextGrid[nextMove] = CellState.COMP;
        return nextGrid;
      } else {
        return currentGrid;
      }
    });
  }, []);

  const handleUserClick = useCallback(
    (index: number) => {
      setGrid((currentGrid) => {
        const nextGrid = [...currentGrid];
        nextGrid[index] = CellState.USER;
        return nextGrid;
      });
      handleCompThink();
      isBotThinking.current = false;
    },
    [handleCompThink]
  );

  const content = useMemo(() => {
    return (
      <div className='flex flex-1 items-center justify-center min-h-0 min-w-0'>
        <div className='aspect-square grid grid-cols-5 grid-rows-5 w-[min(80cqw,80cqh)] h-[min(80cqw,80cqh)]'>
          {grid.map((state, index) => (
            <div
              key={index}
              className={clsx('border-ink transition-all flex items-center justify-center', {
                'border-t-2 border-b-2': index >= 11 && index <= 13,
                'border-l-2 border-r-2': index === 7 || index === 12 || index === 17,
                'cursor-pointer hover:shadow-soft hover:bg-soft':
                  state === CellState.EMPTY &&
                  index % 5 > 0 &&
                  index % 5 < 4 &&
                  index / 5 > 0 &&
                  index / 5 < 4,
              })}
              onClick={() => {
                if (
                  index % 5 === 0 ||
                  index % 5 === 4 ||
                  index / 5 === 0 ||
                  index / 5 === 4 ||
                  grid[index] !== CellState.EMPTY
                )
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
        </div>
      </div>
    );
  }, [grid, handleUserClick]);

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
