import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  TEN_MATCHER_COLUMNS_COUNT,
  TEN_MATCHER_HIGHEST_SCORE_STORAGE_KEY,
  TEN_MATCHER_INITIAL_HELP_COUNT,
  TEN_MATCHER_INITIAL_ROWS_COUNT,
  TEN_MATCHER_MAX_ROWS_COUNT,
} from '@/settings/ten-matcher';
import Rules from './Rules';
import './TenMatcher.css';

function TenMatcher() {
  const { t } = useTranslation('ten-matcher');
  const [numbers, setNumbers] = useState<number[][]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [rowCount, setRowCount] = useState(TEN_MATCHER_INITIAL_ROWS_COUNT);
  const [score, setScore] = useState(0);
  const [highestScore, setHighestScore] = useState(() => {
    const storedScore = localStorage.getItem(TEN_MATCHER_HIGHEST_SCORE_STORAGE_KEY);
    return storedScore ? parseInt(storedScore) : 0;
  });
  const [possibleMatches, setPossibleMatches] = useState<number[][]>([]);
  const [possibleMatchesToHighlight, setPossibleMatchesToHighlight] = useState<number[]>([]);
  const [remainingHelp, setRemainingHelp] = useState(TEN_MATCHER_INITIAL_HELP_COUNT);

  useEffect(() => {
    generateNumbers();
  }, [rowCount]);

  // Check game ending conditions whenever matches or remaining help change
  useEffect(() => {
    const isGameOver = () => {
      // Check if all matches are made and all rows are added
      const allRowsAdded = TEN_MATCHER_MAX_ROWS_COUNT === rowCount;
      const allMatchesMade = matched.length === TEN_MATCHER_COLUMNS_COUNT * rowCount;
      if (allRowsAdded && allMatchesMade) {
        alert(t('winMessage'));
      }

      // Check for game failure condition
      if (remainingHelp === 0) {
        alert(t('gameOverMessage'));
      }
    };

    isGameOver();
  }, [matched, remainingHelp]);

  useEffect(() => {
    if (score > highestScore) {
      setHighestScore(score);
      localStorage.setItem(TEN_MATCHER_HIGHEST_SCORE_STORAGE_KEY, score.toString());
    }
  }, [score, highestScore]);

  useEffect(() => {
    calculatePossibleMatches();
  }, [rowCount, numbers, matched, selected]);

  const generateNumbers = () => {
    const existingNumbers = [...numbers];
    const newNumbers: number[][] = [];
    for (let i = 0; i < TEN_MATCHER_COLUMNS_COUNT; i++) {
      const row: number[] = [];
      for (let j = 0; j < rowCount; j++) {
        let newNumber: number;
        if (i < existingNumbers.length) {
          newNumber = existingNumbers[i][j] || Math.floor(Math.random() * 9) + 1;
        } else {
          do {
            newNumber = Math.floor(Math.random() * 9) + 1;
          } while (newNumber === 10);
        }
        row.push(newNumber);
      }
      newNumbers.push(row);
    }
    setNumbers(newNumbers);
  };

  const handleClick = (columnIndex: number, rowIndex: number) => {
    const index = columnIndex * TEN_MATCHER_MAX_ROWS_COUNT + rowIndex;
    if (matched.includes(index) || selected.includes(index)) return; // Ignore if already matched or selected
    if (selected.length === 0) {
      setSelected([index]);
    } else if (selected.length === 1) {
      const [selectedIndex] = selected;
      const selectedColumn = Math.floor(selectedIndex / TEN_MATCHER_MAX_ROWS_COUNT);
      const selectedRow = selectedIndex % TEN_MATCHER_MAX_ROWS_COUNT;
      const selectedNumber = numbers[selectedColumn][selectedRow];
      const clickedNumber = numbers[columnIndex][rowIndex];

      // Check if the clicked number is adjacent (including diagonally) to the previously selected number
      if (
        Math.abs(columnIndex - selectedColumn) <= 1 &&
        Math.abs(rowIndex - selectedRow) <= 1 &&
        (selectedNumber === clickedNumber || selectedNumber + clickedNumber === 10)
      ) {
        const newMatched = [...matched, selectedIndex, index];
        setMatched(newMatched);
        setScore(score + 1);
        setSelected([]);
      }
    }
  };

  const addRow = () => {
    if (rowCount < TEN_MATCHER_MAX_ROWS_COUNT) {
      setRowCount(rowCount + 1);
    }
  };

  const remainingRows = TEN_MATCHER_MAX_ROWS_COUNT - rowCount;

  const calculatePossibleMatches = () => {
    const possibleMatches: number[][] = [];
    for (let columnIndex = 0; columnIndex < numbers.length; columnIndex++) {
      for (let rowIndex = 0; rowIndex < numbers[columnIndex].length; rowIndex++) {
        const index = columnIndex * TEN_MATCHER_MAX_ROWS_COUNT + rowIndex;
        if (matched.includes(index)) continue;
        const selectedNumber = numbers[columnIndex][rowIndex];
        if (
          selected.length === 0 ||
          (selected.length === 1 &&
            selectedNumber !==
              numbers[Math.floor(selected[0] / TEN_MATCHER_MAX_ROWS_COUNT)][
                selected[0] % TEN_MATCHER_MAX_ROWS_COUNT
              ])
        ) {
          for (
            let i = Math.max(0, columnIndex - 1);
            i <= Math.min(numbers.length - 1, columnIndex + 1);
            i++
          ) {
            for (
              let j = Math.max(0, rowIndex - 1);
              j <= Math.min(numbers[i].length - 1, rowIndex + 1);
              j++
            ) {
              const clickedNumber = numbers[i][j];
              if (
                (i !== columnIndex || j !== rowIndex) &&
                Math.abs(i - columnIndex) <= 1 &&
                Math.abs(j - rowIndex) <= 1 &&
                (selectedNumber === clickedNumber || selectedNumber + clickedNumber === 10)
              ) {
                possibleMatches.push([index, i * TEN_MATCHER_MAX_ROWS_COUNT + j]);
              }
            }
          }
        }
      }
    }

    // Filter out the matches where the numbers are not equal or their sum is not 10
    const filteredMatches = possibleMatches.filter(([index1, index2]) => {
      const [columnIndex1, rowIndex1] = [
        Math.floor(index1 / TEN_MATCHER_MAX_ROWS_COUNT),
        index1 % TEN_MATCHER_MAX_ROWS_COUNT,
      ];
      const [columnIndex2, rowIndex2] = [
        Math.floor(index2 / TEN_MATCHER_MAX_ROWS_COUNT),
        index2 % TEN_MATCHER_MAX_ROWS_COUNT,
      ];
      const number1 = numbers[columnIndex1][rowIndex1];
      const number2 = numbers[columnIndex2][rowIndex2];
      return (
        !matched.includes(index1) &&
        !matched.includes(index2) &&
        (number1 === number2 || number1 + number2 === 10)
      );
    });
    setPossibleMatches(filteredMatches);
  };

  const handleHelpClick = () => {
    if (remainingHelp > 0 && possibleMatches.length > 0) {
      const randomIndex = Math.floor(Math.random() * possibleMatches.length);
      const [firstIndex, secondIndex] = possibleMatches[randomIndex];
      setPossibleMatchesToHighlight([firstIndex, secondIndex]);
      setRemainingHelp(remainingHelp - 1);
    }
  };

  return (
    <Stack align="center" gap="sm" py="md" className="TenMatcher">
      <Title order={1}>{t('title')}</Title>
      <Title order={2}>{t('score', { score })}</Title>
      <Title order={2}>{t('highestScore', { score: highestScore })}</Title>
      <Title order={2}>{t('remainingHelp', { count: remainingHelp })}</Title>
      <div className="grid-container">
        <div className="grid">
          {numbers.map((column, columnIndex) => (
            <div key={columnIndex} className="column">
              {column.map((num, rowIndex) => {
                const index = columnIndex * TEN_MATCHER_MAX_ROWS_COUNT + rowIndex;
                const isMatched = matched.includes(index);
                const isSelected = selected.includes(index);
                const isCompleted =
                  matched.filter(
                    (idx) => Math.floor(idx / TEN_MATCHER_MAX_ROWS_COUNT) === columnIndex,
                  ).length === rowCount;
                const [ii, jj] = possibleMatchesToHighlight;
                const isPossibleMatch = ii === index || jj === index;
                return (
                  <div
                    key={rowIndex}
                    className={`number ${isSelected ? 'selected' : ''} ${isMatched ? 'matched' : ''} ${
                      isCompleted ? 'completed' : ''
                    } ${isPossibleMatch && !isSelected && !isMatched ? 'possible-match' : ''}`}
                    onClick={() => handleClick(columnIndex, rowIndex)}
                    style={{ opacity: isMatched ? 0.5 : 1 }}
                  >
                    {num}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <Group>
        <Button onClick={addRow}>{t('addRow')}</Button>
        <Button onClick={handleHelpClick} variant="light">
          {t('help')}
        </Button>
      </Group>
      <Text>{t('rowsLeftToAdd', { count: remainingRows })}</Text>
      <Rules />
    </Stack>
  );
}

export default TenMatcher;
