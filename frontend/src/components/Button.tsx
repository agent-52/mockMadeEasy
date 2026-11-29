export function Button({
  text,
  className,
  paddingX,
  paddingY,
  onClickFn = {},
  disabled = false,
  loading = false,
}: {
  text: string;
  className: string;
  paddingX: number;
  paddingY: number;
  onClickFn: any;
  disabled: boolean;
  loading?: boolean;
}) {
  return (
    <button
      onClick={onClickFn}
      className={className}
      style={{ paddingInline: paddingX + "px", paddingBlock: paddingY + "px" }}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading && <span className="loading-spinner" aria-hidden="true" />}
      {loading ? `${text}...` : text}
    </button>
  );
}
export function ButtonWithImage({
  text,
  className,
  paddingX,
  paddingY,
  icon,
  onClickFn,
  disabled = false,
}: {
  text: string;
  className: string;
  paddingX: number;
  paddingY: number;
  icon: any;
  onClickFn: any;
  disabled: boolean;
}) {
  return (
    <button
      disabled={disabled}
      className={className}
      style={{ paddingInline: paddingX + "px", paddingBlock: paddingY + "px" }}
      onClick={onClickFn}
    >
      <div className="feature-icon">{icon}</div>
      <span>{text}</span>
    </button>
  );
}
