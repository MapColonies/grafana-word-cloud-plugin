import React, { useEffect, useRef } from 'react';
import { css } from '@emotion/css';
import type { GrafanaTheme2, LinkModel } from '@grafana/data';
import { Icon, Portal, useStyles2 } from '@grafana/ui';

export interface DataLinksMenuProps {
  title: string;
  links: LinkModel[];
  x: number;
  y: number;
  onClose: () => void;
}

export const DataLinksMenu: React.FC<DataLinksMenuProps> = ({ title, links, x, y, onClose }) => {
  const styles = useStyles2(getStyles);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  const left = Math.min(x, Math.max(8, viewportWidth - 240));
  const top = Math.min(y, Math.max(8, viewportHeight - 180));

  return (
    <Portal>
      <div
        ref={menuRef}
        role="menu"
        aria-label={`Data links for ${title}`}
        data-testid="wordcloud-datalinks-menu"
        className={styles.menu}
        style={{ left: `${left}px`, top: `${top}px` }}
      >
        <div className={styles.header}>{title}</div>
        {links.map((link, idx) => (
          <a
            key={`${link.title}-${idx}`}
            role="menuitem"
            href={link.href}
            target={link.target}
            rel={link.target === '_blank' ? 'noopener noreferrer' : undefined}
            className={styles.item}
            onClick={(event) => {
              if (link.onClick) {
                link.onClick(event);
              }
              onClose();
            }}
          >
            <Icon name="external-link-alt" size="sm" />
            <span>{link.title || link.href}</span>
          </a>
        ))}
      </div>
    </Portal>
  );
};

function getStyles(theme: GrafanaTheme2) {
  return {
    menu: css({
      position: 'fixed',
      zIndex: theme.zIndex.dropdown,
      minWidth: 180,
      maxWidth: 280,
      padding: theme.spacing(0.5, 0),
      background: theme.colors.background.elevated,
      border: `1px solid ${theme.colors.border.weak}`,
      borderRadius: theme.shape.radius.default,
      boxShadow: theme.shadows.z3,
    }),
    header: css({
      padding: theme.spacing(0.75, 1.5),
      borderBottom: `1px solid ${theme.colors.border.weak}`,
      fontSize: theme.typography.bodySmall.fontSize,
      fontWeight: theme.typography.fontWeightMedium,
      color: theme.colors.text.secondary,
      unicodeBidi: 'plaintext',
    }),
    item: css({
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      padding: theme.spacing(0.75, 1.5),
      color: theme.colors.text.primary,
      textDecoration: 'none',
      fontSize: theme.typography.bodySmall.fontSize,
      '&:hover': {
        background: theme.colors.action.hover,
      },
    }),
  };
}
