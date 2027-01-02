import React, { useMemo, useState } from 'react';

import Box from '@core/components/Box';
import Card from '@core/components/Card';
import Flex from '@core/components/Flex';
import Grid from '@core/components/Grid';
import { Slider } from '@core/components/Slider';

const WIDTH = 4;

interface CellProps {
  value: number;
  luma: number;
}

const Cell = (props: CellProps) => {
  const { value, luma } = props;

  const [cellValue, setCellValue] = useState(value);

  let color = 'black';

  if (luma >= cellValue) {
    color = `rgba(0, 141, 247,1)`;
  }

  return (
    <Grid.Item
      style={{ backgroundColor: color }}
      css={{
        aspectRatio: '1 / 1',
        textAlign: 'center',
        overflow: 'hidden',
        position: 'relative',

        alignContent: 'center',
      }}
    >
      <Box
        as="input"
        type="number"
        min={0}
        max={1}
        step={0.01}
        css={{
          all: 'unset',
          width: '100%',
          height: '100%',
          cursor: 'pointer',
          fontSize: 'var(--font-size-1)',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '-1px',
          '&::-webkit-inner-spin-button, &::-webkit-outer-spin-button': {
            WebkitAppearance: 'none',
            margin: 0,
          },
          '&[type=number]': {
            appearance: 'textfield',
          },
        }}
        value={cellValue}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
          setCellValue(Number(event.target.value))
        }
      />
    </Grid.Item>
  );
};

const emptyMatrix = [
  [0.75, 1.0, 1.0, 0.75],
  [1.0, 0.5, 0.25, 1.0],
  [1.0, 0.25, 0.5, 1.0],
  [0.75, 1.0, 1.0, 0.75],
];

const ThresholdVisualizer = () => {
  const [luma, setLuma] = useState(0.5);

  const handleLumaChange = (value: number) => {
    setLuma(value);
  };

  const matrix = useMemo(
    () =>
      emptyMatrix
        .map((row, y) =>
          row.map((_, x) => {
            return {
              value: emptyMatrix[y][x],
            };
          })
        )
        .reverse(),
    []
  );

  return (
    <Card css={{ width: '100%' }}>
      <Card.Body
        as={Flex}
        direction="column"
        dotMatrix
        justifyContent="center"
        gap="6"
      >
        <Grid
          css={{
            borderBottom: 'var(--hairline-width) solid var(--border-color)',
            borderRight: 'var(--hairline-width) solid var(--border-color)',
            position: 'relative',
            width: '100%',
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              backgroundImage: `
                     repeating-linear-gradient(
                       to right,
                       var(--border-color) 0,
                       var(--border-color) var(--hairline-width),
                       transparent var(--hairline-width),
                       transparent calc(100% / ${WIDTH})
                     ),
                     repeating-linear-gradient(
                       to bottom,
                       var(--border-color) 0,
                       var(--border-color) var(--hairline-width),
                       transparent var(--hairline-width),
                       transparent calc(100% / ${WIDTH})
                     )
                   `,
            },
          }}
          templateColumns={`repeat(${WIDTH}, 1fr)`}
        >
          {matrix.map((row, y) => (
            <React.Fragment key={y}>
              {row.map(({ value }, x) => (
                <Cell key={`${x}-${y}`} value={value} luma={luma} />
              ))}
            </React.Fragment>
          ))}
        </Grid>
        <Slider
          id="pixelation"
          aria-label="Pixelation"
          label="Luma"
          min={0.0}
          max={1.0}
          step={0.01}
          value={luma}
          onChange={handleLumaChange}
        />
      </Card.Body>
    </Card>
  );
};

export default ThresholdVisualizer;
