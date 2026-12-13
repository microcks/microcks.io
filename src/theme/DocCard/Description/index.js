import React from 'react';
import Description from '@theme-original/DocCard/Description';

const MAX_CHILDREN = 6;

export default function DescriptionWrapper(props) {
  const {item} = props;
  const tags = item?.customProps?.tags ?? [];
  const children = item?.type === 'category' ? item.items : [];
  return (
    <>
      <Description {...props} />
      {children.length > 0 && (
        <ul className="mk-card-children">
          {children.slice(0, MAX_CHILDREN).map((child) => (
            <li key={child.label}>{child.label}</li>
          ))}
          {children.length > MAX_CHILDREN && (
            <li>+ {children.length - MAX_CHILDREN} more…</li>
          )}
        </ul>
      )}
      {tags.length > 0 && (
        <div className="mk-card-tags">
          {/* Visually hidden ", " between tags: keeps them as a readable list for screen readers,
              agents and HTML-to-Markdown parity ("Kafka, Avro" instead of "KafkaAvro"). */}
          {tags.map((t, i) => (
            <React.Fragment key={t}>
              {i > 0 && <span className="mk-visually-hidden">, </span>}
              <span className="mk-card-tag">{t}</span>
            </React.Fragment>
          ))}
        </div>
      )}
    </>
  );
}
