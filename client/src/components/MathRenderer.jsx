import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Renders text that may contain LaTeX math in multiple formats:
 *  - \( ... \)   inline
 *  - \[ ... \]   display
 *  - $ ... $     inline
 *  - $$ ... $$   display
 */
const renderMath = (text) => {
  if (!text) return '';

  let result = String(text);

  // 1. $$ ... $$ display mode
  result = result.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => {
    try {
      return katex.renderToString(inner.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return `<span class="text-red-500">${inner}</span>`;
    }
  });

  // 2. \[ ... \] display mode
  result = result.replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => {
    try {
      return katex.renderToString(inner.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return `<span class="text-red-500">${inner}</span>`;
    }
  });

  // 3. \( ... \) inline mode
  result = result.replace(/\\\(([\s\S]*?)\\\)/g, (_, inner) => {
    try {
      return katex.renderToString(inner.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return `<span class="text-red-500">${inner}</span>`;
    }
  });

  // 4. $ ... $ inline (but not $$)
  result = result.replace(/(?<!\$)\$(?!\$)([\s\S]*?)(?<!\$)\$(?!\$)/g, (_, inner) => {
    try {
      return katex.renderToString(inner.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return `<span class="text-red-500">${inner}</span>`;
    }
  });

  // Basic Markdown
  result = result
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');

  return result;
};

const MathRenderer = ({ content, className = '' }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current && content) {
      containerRef.current.innerHTML = renderMath(content);
    }
  }, [content]);

  return (
    <span
      ref={containerRef}
      className={`math-content ${className}`}
    />
  );
};

export default MathRenderer;
