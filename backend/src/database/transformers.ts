// Postgres returns DECIMAL columns as strings; convert them back to numbers.
export const decimalTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | null) => (value === null || value === undefined ? null : parseFloat(value)),
};
