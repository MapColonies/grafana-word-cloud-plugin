import React, { useCallback, useMemo, useState } from 'react';
import { css } from '@emotion/css';
import { formattedValueToString, type GrafanaTheme2, type LinkModel, type PanelProps } from '@grafana/data';
import { locationService, PanelDataErrorView } from '@grafana/runtime';
import { useStyles2, useTheme2 } from '@grafana/ui';
import { useWordCloudLayout } from '../hooks/useWordCloudLayout';
import type { PlacedWord, WordCloudOptions } from '../types';
import { extractWords } from '../utils/data';
import { DataLinksMenu } from './DataLinksMenu';
import { WordCloudTooltip } from './WordCloudTooltip';

interface HoveredState {
  word: PlacedWord;
  x: number;
  y: number;
}

interface ActiveLinksMenu {
  title: string;
  links: LinkModel[];
  x: number;
  y: number;
}

export const WordCloudPanel: React.FC<PanelProps<WordCloudOptions>> = ({
  options,
  data,
  width,
  height,
  fieldConfig,
  id,
}) => {
  const theme = useTheme2();
  const styles = useStyles2(getStyles);

  const [hovered, setHovered] = useState<HoveredState | null>(null);
  const [linksMenu, setLinksMenu] = useState<ActiveLinksMenu | null>(null);

  const words = useMemo(() => extractWords(data.series, options, theme), [data.series, options, theme]);

  const { placedWords } = useWordCloudLayout({
    words,
    width,
    height,
    options,
    defaultFontFamily: theme.typography.fontFamily,
  });

  const getWordLinks = useCallback((word: PlacedWord): LinkModel[] => {
    if (!word.sourceField?.getLinks || word.sourceRowIndex === undefined) {
      return [];
    }
    return word.sourceField.getLinks({ valueRowIndex: word.sourceRowIndex });
  }, []);

  const clickVariable = options.clickVariable?.trim() || '';

  const handleWordActivate = useCallback(
    (word: PlacedWord, clientX: number, clientY: number, event: React.MouseEvent | React.KeyboardEvent) => {
      if (clickVariable) {
        locationService.partial({ [`var-${clickVariable}`]: word.fullText }, true);
      }

      const links = getWordLinks(word);
      if (links.length === 1) {
        const link = links[0];
        if (link.onClick) {
          link.onClick(event);
        } else if (link.href) {
          window.open(link.href, link.target || '_self', link.target === '_blank' ? 'noopener,noreferrer' : undefined);
        }
      } else if (links.length > 1) {
        setLinksMenu({
          title: word.fullText,
          links,
          x: clientX,
          y: clientY,
        });
      }
    },
    [clickVariable, getWordLinks]
  );

  if (data.series.length === 0 || words.length === 0) {
    return (
      <PanelDataErrorView
        fieldConfig={fieldConfig}
        panelId={id}
        data={data}
        needsStringField={options.inputMode === 'tokenize'}
        needsNumberField={options.inputMode === 'fields'}
      />
    );
  }

  const hoveredLinksCount = hovered ? getWordLinks(hovered.word).length : 0;
  const hasClickAction = Boolean(clickVariable) || hoveredLinksCount > 0;
  const clickHint = clickVariable
    ? `Click to set $${clickVariable}`
    : hoveredLinksCount > 1
      ? `Click to view ${hoveredLinksCount} data links`
      : hoveredLinksCount === 1
        ? 'Click to open data link'
        : undefined;

  return (
    <div
      className={styles.wrapper}
      style={{ width, height }}
      data-testid="wordcloud-panel"
      onMouseLeave={() => setHovered(null)}
    >
      <svg
        role="img"
        aria-label={`Word cloud with ${placedWords.length} words`}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={styles.svg}
      >
        <g transform={`translate(${width / 2}, ${height / 2})`}>
          {placedWords.map((word) => {
            const isHovered = hovered?.word.fullText === word.fullText;
            const isDimmed = hovered !== null && !isHovered;
            const wordLinks = getWordLinks(word);
            const interactive = Boolean(clickVariable) || wordLinks.length > 0;

            return (
              <text
                key={word.fullText}
                data-testid="wordcloud-word"
                data-word={word.fullText}
                textAnchor="middle"
                tabIndex={interactive ? 0 : undefined}
                role={interactive ? 'button' : undefined}
                aria-label={`${word.fullText}: ${formattedValueToString(word.formattedValue)}`}
                transform={`translate(${word.x}, ${word.y}) rotate(${word.rotate})`}
                className={interactive ? styles.interactiveWord : styles.word}
                style={{
                  fontSize: `${word.size}px`,
                  fontFamily: word.font,
                  fontWeight: word.weight,
                  fill: word.color,
                  opacity: isDimmed ? 0.3 : 1,
                }}
                onMouseEnter={(e) => setHovered({ word, x: e.clientX, y: e.clientY })}
                onMouseMove={(e) => setHovered({ word, x: e.clientX, y: e.clientY })}
                onMouseLeave={() => setHovered(null)}
                onClick={(e) => {
                  if (interactive) {
                    handleWordActivate(word, e.clientX, e.clientY, e);
                  }
                }}
                onKeyDown={(e) => {
                  if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    const rect = e.currentTarget.getBoundingClientRect();
                    handleWordActivate(word, rect.left + rect.width / 2, rect.top + rect.height / 2, e);
                  }
                }}
              >
                {word.text}
              </text>
            );
          })}
        </g>
      </svg>

      {options.enableTooltip && hovered && !linksMenu && (
        <WordCloudTooltip
          word={hovered.word}
          x={hovered.x}
          y={hovered.y}
          showPercentage={options.showPercentageInTooltip}
          hasClickAction={hasClickAction}
          clickHint={clickHint}
        />
      )}

      {linksMenu && (
        <DataLinksMenu
          title={linksMenu.title}
          links={linksMenu.links}
          x={linksMenu.x}
          y={linksMenu.y}
          onClose={() => setLinksMenu(null)}
        />
      )}
    </div>
  );
};

function getStyles(theme: GrafanaTheme2) {
  return {
    wrapper: css({
      position: 'relative',
      overflow: 'hidden',
      userSelect: 'none',
    }),
    svg: css({
      display: 'block',
      direction: 'ltr',
    }),
    word: css({
      unicodeBidi: 'plaintext',
      transition: 'opacity 140ms ease',
    }),
    interactiveWord: css({
      unicodeBidi: 'plaintext',
      cursor: 'pointer',
      transition: 'opacity 140ms ease',
      '&:focus-visible': {
        outline: `2px solid ${theme.colors.primary.main}`,
        outlineOffset: 2,
      },
    }),
  };
}
