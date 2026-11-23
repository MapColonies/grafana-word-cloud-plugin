import React from 'react';
import { css } from '@emotion/css';
import { formattedValueToString, type GrafanaTheme2 } from '@grafana/data';
import { Portal, useStyles2 } from '@grafana/ui';
import type { PlacedWord } from '../types';

export interface WordCloudTooltipProps {
  word: PlacedWord;
  x: number;
  y: number;
  showPercentage: boolean;
  hasClickAction: boolean;
  clickHint?: string;
}

const TOOLTIP_OFFSET = 14;
const ESTIMATED_WIDTH = 220;
const ESTIMATED_HEIGHT = 96;

export const WordCloudTooltip: React.FC<WordCloudTooltipProps> = ({
  word,
  x,
  y,
  showPercentage,
  hasClickAction,
  clickHint,
}) => {
  const styles = useStyles2(getStyles);

  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

  const left = x + TOOLTIP_OFFSET + ESTIMATED_WIDTH > viewportWidth ? Math.max(8, x - ESTIMATED_WIDTH - TOOLTIP_OFFSET) : x + TOOLTIP_OFFSET;
  const top = y + TOOLTIP_OFFSET + ESTIMATED_HEIGHT > viewportHeight ? Math.max(8, y - ESTIMATED_HEIGHT - TOOLTIP_OFFSET) : y + TOOLTIP_OFFSET;

  return (
    <Portal>
      <div
        role="tooltip"
        data-testid="wordcloud-tooltip"
        className={styles.container}
        style={{ left: `${left}px`, top: `${top}px` }}
      >
        <div className={styles.header}>
          <span className={styles.swatch} style={{ backgroundColor: word.color }} />
          <span className={styles.word}>{word.fullText}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Value</span>
          <span className={styles.value}>{formattedValueToString(word.formattedValue)}</span>
        </div>
        {showPercentage && (
          <div className={styles.row}>
            <span className={styles.label}>Share</span>
            <span className={styles.value}>{word.percentage.toFixed(1)}%</span>
          </div>
        )}
        {hasClickAction && clickHint && <div className={styles.hint}>{clickHint}</div>}
      </div>
    </Portal>
  );
};

function getStyles(theme: GrafanaTheme2) {
  return {
    container: css({
      position: 'fixed',
      zIndex: theme.zIndex.tooltip,
      pointerEvents: 'none',
      minWidth: 160,
      maxWidth: 280,
      padding: theme.spacing(1, 1.5),
      background: theme.colors.background.elevated,
      border: `1px solid ${theme.colors.border.weak}`,
      borderRadius: theme.shape.radius.default,
      boxShadow: theme.shadows.z3,
      color: theme.colors.text.primary,
      fontSize: theme.typography.bodySmall.fontSize,
    }),
    header: css({
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      marginBottom: theme.spacing(0.75),
      paddingBottom: theme.spacing(0.5),
      borderBottom: `1px solid ${theme.colors.border.weak}`,
      fontWeight: theme.typography.fontWeightMedium,
      wordBreak: 'break-word',
    }),
    swatch: css({
      width: 10,
      height: 10,
      borderRadius: '50%',
      flexShrink: 0,
    }),
    word: css({
      unicodeBidi: 'plaintext',
    }),
    row: css({
      display: 'flex',
      justifyContent: 'space-between',
      gap: theme.spacing(2),
      lineHeight: 1.5,
    }),
    label: css({
      color: theme.colors.text.secondary,
    }),
    value: css({
      fontWeight: theme.typography.fontWeightMedium,
      fontVariantNumeric: 'tabular-nums',
    }),
    hint: css({
      marginTop: theme.spacing(0.75),
      paddingTop: theme.spacing(0.5),
      borderTop: `1px solid ${theme.colors.border.weak}`,
      color: theme.colors.text.secondary,
      fontSize: theme.typography.pxToRem(11),
    }),
  };
}
