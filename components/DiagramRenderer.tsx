import React from 'react';

interface DiagramRendererProps {
  svgContent: string;
}

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({ svgContent }) => {
  if (!svgContent) return null;

  return (
    <div 
      className="w-full h-full overflow-auto flex justify-center items-center bg-white p-4 rounded-lg shadow-inner"
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
};