interface ShapeProps {
  className?: string;
}

export const HeartShape = ({ className }: ShapeProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 21s-7.6-4.9-9.6-9.3C.9 8.300 2.900 4.500 6.500 4.500c2.300 0 4.200 1.300 5.500 3.400 1.300-2.100 3.200-3.400 5.500-3.400 3.600 0 5.600 3.800 4.100 7.200C19.600 16.100 12 21 12 21Z"
    />
  </svg>
);

export const StarShape = ({ className }: ShapeProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M12 0c.9 7.300 4.700 11.100 12 12-7.300.9-11.100 4.700-12 12-.9-7.300-4.700-11.100-12-12C7.300 11.100 11.100 7.300 12 0Z" />
  </svg>
);
